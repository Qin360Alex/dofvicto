'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, leads, user } from '@/lib/db/schema'
import {
  sendLeadAssignedNotification,
  sendLeadStatusToCustomer,
  sendNewLeadNotification,
} from '@/lib/email'
import { requireRole } from '@/lib/rbac'
import {
  LEAD_STATUSES,
  type LeadStatus,
  type LeadSource,
  LEAD_SOURCES,
} from '@/lib/lead-types'
import { CUSTOMER_SEGMENTS, type CustomerSegment } from '@/lib/customer-types'

function customerSegmentFromLead(buyerSegment: string | null): CustomerSegment {
  const raw = buyerSegment?.trim().toLowerCase()
  if (raw && (CUSTOMER_SEGMENTS as readonly string[]).includes(raw)) {
    return raw as CustomerSegment
  }
  return 'retail'
}
export type LeadActionState = {
  success: boolean
  message: string
}

export async function updateLeadStatus(leadId: number, status: LeadStatus): Promise<LeadActionState> {
  await requireRole(['super_admin', 'sales'])

  if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1)
  if (!lead) return { success: false, message: 'Lead not found.' }

  let customerId = lead.customerId

  if (status === 'won' && !customerId) {
    const [customer] = await db
      .insert(customers)
      .values({
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        segment: customerSegmentFromLead(lead.buyerSegment),
        notes: lead.message,
        leadId: lead.id,
      })
      .returning({ id: customers.id })
    customerId = customer?.id ?? null
  }

  await db
    .update(leads)
    .set({
      status,
      customerId,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId))

  if (lead.email && lead.status !== status) {
    sendLeadStatusToCustomer({
      to: lead.email,
      name: lead.name,
      status,
      productInterest: lead.productInterest ?? undefined,
    })
  }

  revalidatePath('/dashboard/leads')
  revalidatePath(`/dashboard/leads/${leadId}`)
  revalidatePath('/dashboard/customers')
  revalidatePath('/dashboard')

  return {
    success: true,
    message:
      status === 'won' && customerId
        ? 'Lead marked as won — customer record created.'
        : 'Lead status updated.',
  }
}

export async function updateLeadDetails(
  leadId: number,
  _prev: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  await requireRole(['super_admin', 'sales'])

  const notes = String(formData.get('notes') ?? '').trim()
  const assignedTo = String(formData.get('assignedTo') ?? '').trim() || null
  const status = String(formData.get('status') ?? '') as LeadStatus
  const source = String(formData.get('source') ?? '') as LeadSource

  if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }
  if (!(LEAD_SOURCES as readonly string[]).includes(source)) {
    return { success: false, message: 'Invalid source.' }
  }

  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1)
  if (!lead) return { success: false, message: 'Lead not found.' }

  let customerId = lead.customerId

  if (status === 'won' && !customerId) {
    const [customer] = await db
      .insert(customers)
      .values({
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        segment: customerSegmentFromLead(lead.buyerSegment),
        notes: lead.message,
        leadId: lead.id,
      })
      .returning({ id: customers.id })
    customerId = customer?.id ?? null
  }

  await db
    .update(leads)
    .set({
      notes: notes || null,
      assignedTo,
      status,
      source,
      customerId,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId))

  if (assignedTo && assignedTo !== lead.assignedTo) {
    const [assignee] = await db
      .select({ email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, assignedTo))
      .limit(1)
    if (assignee?.email) {
      sendLeadAssignedNotification({
        to: assignee.email,
        assigneeName: assignee.name,
        leadId,
        leadName: lead.name,
        phone: lead.phone,
        productInterest: lead.productInterest ?? undefined,
      })
    }
  }

  if (lead.email && lead.status !== status) {
    sendLeadStatusToCustomer({
      to: lead.email,
      name: lead.name,
      status,
      productInterest: lead.productInterest ?? undefined,
      notes: notes || undefined,
    })
  }

  revalidatePath('/dashboard/leads')
  revalidatePath(`/dashboard/leads/${leadId}`)
  revalidatePath('/dashboard/customers')
  revalidatePath('/dashboard')

  return {
    success: true,
    message:
      status === 'won' && customerId
        ? 'Lead updated — customer record created.'
        : 'Lead updated.',
  }
}

export async function createManualLead(
  _prev: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const name = String(formData.get('name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const productInterest = String(formData.get('productInterest') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()
  const source = String(formData.get('source') ?? 'other') as LeadSource

  if (!name || !phone) {
    return { success: false, message: 'Name and phone are required.' }
  }

  const [created] = await db
    .insert(leads)
    .values({
      name,
      phone,
      email: email || null,
      productInterest: productInterest || null,
      message: message || null,
      source: (LEAD_SOURCES as readonly string[]).includes(source) ? source : 'other',
      status: 'new',
      assignedTo: session.user.id,
    })
    .returning({ id: leads.id })

  if (created) {
    sendNewLeadNotification({
      leadId: created.id,
      name,
      phone,
      email: email || undefined,
      productInterest: productInterest || undefined,
      message: message || undefined,
    })
  }

  revalidatePath('/dashboard/leads')
  revalidatePath('/dashboard')

  return { success: true, message: 'Lead added to pipeline.' }
}
