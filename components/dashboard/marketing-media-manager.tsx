'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import {
  Upload,
  ImageIcon,
  Film,
  MapPin,
  Loader2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react'
import { saveMarketingSlotMeta, uploadMarketingSlotMedia } from '@/app/actions/marketing-media'
import type { ResolvedMediaSlot } from '@/lib/marketing-media-store'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function MarketingMediaManager({
  slots,
  uploadLimits,
}: {
  slots: ResolvedMediaSlot[]
  uploadLimits?: { image: string; video: string }
}) {
  const imageLimit = uploadLimits?.image ?? '8 MB'
  const videoLimit = uploadLimits?.video ?? '25 MB'

  return (
    <div data-guide="website-media" className="space-y-8">
      <div className="rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/5 to-primary/5 p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground">How this works</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          <li>Each card is a <strong className="text-foreground">placement</strong> on the public website — logo, hero, packhouse, brand film, etc.</li>
          <li>Upload replaces the asset on Cloudinary and updates the live site immediately.</li>
          <li>Product photos are managed separately under <strong className="text-foreground">Products</strong> — they feed the catalog automatically.</li>
          <li>Recommended: PNG or WebP for images ({imageLimit} max), MP4 (H.264) under {videoLimit} for video. Limits are configurable in <code className="text-xs">.env.local</code>.</li>
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {slots.map((slot) => (
          <MediaSlotCard key={slot.slot} slot={slot} />
        ))}
      </div>
    </div>
  )
}

function MediaSlotCard({ slot }: { slot: ResolvedMediaSlot }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, startTransition] = useTransition()
  const [uploading, setUploading] = useState(false)
  const previewSrc = slot.displayUrl || slot.url
  const previewKey = slot.cacheKey

  async function handleUpload(file: File) {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('alt', slot.alt)

      const result = await uploadMarketingSlotMedia(slot.slot as MarketingSlotId, formData)
      if (result.success) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    } finally {
      setUploading(false)
    }
  }

  function saveMeta(formData: FormData) {
    startTransition(async () => {
      const result = await saveMarketingSlotMeta(slot.slot as MarketingSlotId, { success: false, message: '' }, formData)
      if (result.success) {
        toast.success(result.message)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  const isVideo = slot.mediaType === 'video'
  const busy = uploading || pending

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="relative aspect-[16/10] bg-muted">
        {previewSrc ? (
          isVideo ? (
            <video
              key={previewKey}
              src={previewSrc}
              className="h-full w-full object-cover"
              muted
              playsInline
              controls
              preload="metadata"
            />
          ) : (
            <Image
              key={previewKey}
              src={previewSrc}
              alt={slot.alt}
              fill
              className="object-cover"
              unoptimized={previewSrc.startsWith('http')}
            />
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            {isVideo ? <Film className="h-10 w-10 opacity-40" /> : <ImageIcon className="h-10 w-10 opacity-40" />}
            <span className="text-xs">No asset yet</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge variant="outline" className="bg-background/90 text-[10px] backdrop-blur-sm">
            {isVideo ? 'Video' : 'Image'}
          </Badge>
          <Badge variant="outline" className="bg-background/90 text-[10px] backdrop-blur-sm">
            {slot.slot}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="font-heading text-lg font-semibold text-foreground">{slot.label}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{slot.description}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-leaf" aria-hidden="true" />
            {slot.usageHint}
          </p>
        </div>

        <form action={saveMeta} className="space-y-3 border-t border-border pt-4">
          <div className="space-y-1.5">
            <Label htmlFor={`alt-${slot.slot}`} className="text-xs">
              Alt text (accessibility)
            </Label>
            <Input id={`alt-${slot.slot}`} name="alt" defaultValue={slot.alt} disabled={busy} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`desc-${slot.slot}`} className="text-xs">
              Internal description
            </Label>
            <Textarea
              id={`desc-${slot.slot}`}
              name="description"
              rows={2}
              defaultValue={slot.description}
              disabled={busy}
              className="text-sm"
            />
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={busy}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save details'}
          </Button>
        </form>

        <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-4">
          <input
            ref={fileRef}
            type="file"
            accept={isVideo ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleUpload(file)
              e.target.value = ''
            }}
          />
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className={cn('flex-1 sm:flex-none')}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Replace {isVideo ? 'video' : 'image'}
          </Button>
          {slot.url && (
            <Button
              nativeButton={false}
              render={
                <a href={slot.url} target="_blank" rel="noopener noreferrer" />
              }
              variant="ghost"
              size="sm"
            >
              <ExternalLink className="h-4 w-4" />
              Open
            </Button>
          )}
        </div>

        {slot.updatedAt && (
          <p className="text-[10px] text-muted-foreground">
            Last updated {new Date(slot.updatedAt).toLocaleString()}
          </p>
        )}

        {slot.cloudinaryPublicId && (
          <p className="truncate text-[10px] text-muted-foreground" title={slot.cloudinaryPublicId}>
            Cloudinary: {slot.cloudinaryPublicId}
          </p>
        )}
      </div>
    </article>
  )
}

export function MarketingMediaRefreshHint() {
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
      Changes appear on the public site within seconds after upload.
    </p>
  )
}
