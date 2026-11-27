import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/rbac'
import { isCloudinaryConfigured, uploadDeliveryProofImage } from '@/lib/cloudinary'
import { getProductUploadMaxBytes, productUploadMaxLabel } from '@/lib/upload-config'

export async function POST(request: NextRequest) {
  try {
    await requireRole(['super_admin', 'delivery'])

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { error: 'Cloudinary is not configured. Paste an image URL instead.' },
        { status: 503 },
      )
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const deliveryId = Number(formData.get('deliveryId'))

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    if (!Number.isFinite(deliveryId) || deliveryId <= 0) {
      return NextResponse.json({ error: 'Invalid delivery.' }, { status: 400 })
    }

    const maxSize = getProductUploadMaxBytes()
    if (file.size > maxSize) {
      return NextResponse.json({ error: `File must be under ${productUploadMaxLabel()}.` }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadDeliveryProofImage(buffer, deliveryId, file.type || 'image/jpeg')

    return NextResponse.json({ url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}