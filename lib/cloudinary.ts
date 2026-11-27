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
