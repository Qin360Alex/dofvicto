import { v2 as cloudinary } from 'cloudinary'

export function getCloudinaryRootFolder(): string {
  return process.env.CLOUDINARY_ROOT_FOLDER?.trim() || 'dofvicto'
}

export function getCloudinaryUploadPreset(): string | undefined {
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim()
  return preset || undefined
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  )
}

function getCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured')
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
  return cloudinary
}

export function getProductImageFolder(): string {
  return `${getCloudinaryRootFolder()}/products`
}

export async function uploadProductImage(
  file: Buffer,
  filename: string,
  mimeType = 'image/jpeg',
): Promise<string> {
  const cld = getCloudinary()
  const base64 = `data:${mimeType};base64,${file.toString('base64')}`

  const result = await cld.uploader.upload(base64, {
    folder: getProductImageFolder(),
    public_id: filename.replace(/\.[^.]+$/, '').slice(0, 80),
    overwrite: true,
    resource_type: 'image',
  })

  return result.secure_url
}

export function getMarketingFolder(): string {
  return `${getCloudinaryRootFolder()}/marketing`
}

export function getBrandFolder(): string {
  return `${getCloudinaryRootFolder()}/brand`
}

export async function uploadMarketingAsset(
  file: Buffer,
  publicId: string,
  resourceType: 'image' | 'video',
  mimeType: string,
): Promise<{ url: string; publicId: string }> {
  const cld = getCloudinary()
  const base64 = `data:${mimeType};base64,${file.toString('base64')}`

  const result = await cld.uploader.upload(base64, {
    public_id: publicId,
    overwrite: true,
    resource_type: resourceType,
  })

  return { url: result.secure_url, publicId: result.public_id }
}

export function getDeliveriesFolder(): string {
  return `${getCloudinaryRootFolder()}/deliveries`
}

export async function uploadDeliveryProofImage(
  file: Buffer,
  deliveryId: number,
  mimeType = 'image/jpeg',
): Promise<string> {
  const cld = getCloudinary()
  const base64 = `data:${mimeType};base64,${file.toString('base64')}`
  const stamp = Date.now()

  const result = await cld.uploader.upload(base64, {
    folder: getDeliveriesFolder(),
    public_id: `pod-${deliveryId}-${stamp}`,
    overwrite: false,
    resource_type: 'image',
  })

  return result.secure_url
}

// --- Private business documents (signed eTIMS invoices, LPOs, delivery notes) -----------------
// Stored as `authenticated` raw files: never publicly reachable, only via short-lived signed URLs
// generated server-side after a role check (see /api/documents/[id]).

export function getDocumentsFolder(): string {
  return `${getCloudinaryRootFolder()}/documents`
}

export async function uploadPrivateDocument(
  file: Buffer,
  publicId: string,
): Promise<{ publicId: string; resourceType: 'raw'; bytes: number }> {
  const cld = getCloudinary()
  const result = await new Promise<{ public_id: string; bytes: number }>((resolve, reject) => {
    const stream = cld.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: 'raw',
        type: 'authenticated',
        overwrite: false,
        unique_filename: false,
        use_filename: false,
      },
      (error, res) => {
        if (error || !res) reject(error ?? new Error('Upload failed'))
        else resolve({ public_id: res.public_id, bytes: res.bytes })
      },
    )
    stream.end(file)
  })
  return { publicId: result.public_id, resourceType: 'raw', bytes: result.bytes }
}

/** Short-lived signed URL for an authenticated asset (server use only — never sent to the browser). */
export function signedDocumentUrl(publicId: string, resourceType = 'raw'): string {
  const cld = getCloudinary()
  return cld.url(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    sign_url: true,
    secure: true,
  })
}

export async function fetchPrivateDocument(publicId: string, resourceType = 'raw'): Promise<Buffer> {
  const res = await fetch(signedDocumentUrl(publicId, resourceType), { cache: 'no-store' })
  if (!res.ok) throw new Error(`Could not fetch document (HTTP ${res.status})`)
  return Buffer.from(await res.arrayBuffer())
}

export async function deletePrivateDocument(publicId: string, resourceType = 'raw'): Promise<void> {
  const cld = getCloudinary()
  await cld.uploader.destroy(publicId, { resource_type: resourceType, type: 'authenticated', invalidate: true })
}
