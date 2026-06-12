import { getCustomerByUserId } from '@/lib/customers'
import { requireCustomerSession } from '@/lib/rbac'

export async function getPortalContext() {
  const session = await requireCustomerSession()
  const customer = await getCustomerByUserId(session.user.id)
  return { session, customer }
}
