import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/rbac'
import { isCloudinaryConfigured, uploadProductImage } from '@/lib/cloudinary'
import { getProductUploadMaxBytes, productUploadMaxLabel } from '@/lib/upload-config'

export async function POST(request: NextRequest) {
  try {
    await requireRole(['super_admin', 'inventory'])

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { error: 'Cloudinary is not configured. Paste an image URL instead.' },
        { status: 503 },
      )
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const maxSize = getProductUploadMaxBytes()
    if (file.size > maxSize) {
      return NextResponse.json({ error: `File must be under ${productUploadMaxLabel()}.` }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadProductImage(buffer, file.name, file.type || 'image/jpeg')

    return NextResponse.json({ url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
