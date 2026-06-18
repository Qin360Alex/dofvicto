/**
 * Upload size limits — configure via .env.local (server-only).
 */

function parseMegabytes(envKey: string, defaultMb: number): number {
  const raw = process.env[envKey]?.trim()
  if (!raw) return defaultMb
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return defaultMb
  return parsed
}

function mbToBytes(mb: number): number {
  return Math.floor(mb * 1024 * 1024)
}

function formatMb(mb: number): string {
  return Number.isInteger(mb) ? String(mb) : mb.toFixed(1)
}

/** Next.js Server Actions body limit (e.g. `25mb`). Must be ≥ largest marketing upload. */
export function getServerActionsBodySizeLimit(): string {
  return process.env.SERVER_ACTIONS_BODY_SIZE_LIMIT?.trim() || '25mb'
}

export function getMarketingImageMaxBytes(): number {
  return mbToBytes(parseMegabytes('MARKETING_UPLOAD_MAX_IMAGE_MB', 8))
}

export function getMarketingVideoMaxBytes(): number {
  return mbToBytes(parseMegabytes('MARKETING_UPLOAD_MAX_VIDEO_MB', 25))
}

export function getProductUploadMaxBytes(): number {
  return mbToBytes(parseMegabytes('PRODUCT_UPLOAD_MAX_MB', 5))
}

export function marketingImageMaxLabel(): string {
  return `${formatMb(parseMegabytes('MARKETING_UPLOAD_MAX_IMAGE_MB', 8))} MB`
}

export function marketingVideoMaxLabel(): string {
  return `${formatMb(parseMegabytes('MARKETING_UPLOAD_MAX_VIDEO_MB', 25))} MB`
}

export function productUploadMaxLabel(): string {
  return `${formatMb(parseMegabytes('PRODUCT_UPLOAD_MAX_MB', 5))} MB`
}

export function marketingUploadLimitMessage(isVideo: boolean): string {
  return isVideo
    ? `Video must be under ${marketingVideoMaxLabel()}.`
    : `Image must be under ${marketingImageMaxLabel()}.`
}
