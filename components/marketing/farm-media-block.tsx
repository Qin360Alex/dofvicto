'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Play, Pause, Volume2, VolumeX } from 'lucide-react'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { Button } from '@/components/ui/button'

type MediaRef = { src: string; alt: string; cacheKey?: string }

type FarmMediaBlockProps = {
  videoUrl: string | null
  videoCacheKey?: string
  poster: MediaRef
  harvest: MediaRef
  packhouse: MediaRef
  className?: string
}

export function FarmMediaBlock({
  videoUrl,
  videoCacheKey,
  poster,
  harvest,
  packhouse,
  className,
}: FarmMediaBlockProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)

  function togglePlay() {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      void el.play()
      setPlaying(true)
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  return (
    <section className={className}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-5">
            <span className="text-sm font-semibold uppercase tracking-wider text-accent">See the harvest</span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
              From Kenyan soil to your kitchen
            </h2>
            <p className="leading-relaxed text-muted-foreground text-pretty">
              Walk through our fields and packhouse — where grading, care and cold-chain awareness turn a harvest into
              produce you can trust.
            </p>
            <Button nativeButton={false} render={<Link href="/about" />} variant="outline">
              Our story
            </Button>
          </div>

          <div className="relative">
            {videoUrl ? (
              <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/5">
                <video
                  key={videoCacheKey ?? videoUrl}
                  ref={videoRef}
                  className="aspect-[4/3] w-full object-cover"
                  poster={poster.src}
                  muted={muted}
                  playsInline
                  loop
                  preload="metadata"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                >
                  <source src={videoUrl} type="video/mp4" />
                </video>
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-background/90 text-primary shadow-md backdrop-blur-sm transition-transform hover:scale-105"
                    aria-label={playing ? 'Pause video' : 'Play video'}
                  >
                    {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 pl-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-background/80 text-muted-foreground backdrop-blur-sm"
                    aria-label={muted ? 'Unmute' : 'Mute'}
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <LivingHarvestCollage poster={poster} harvest={harvest} packhouse={packhouse} />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function LivingHarvestCollage({
  poster,
  harvest,
  packhouse,
}: {
  poster: MediaRef
  harvest: MediaRef
  packhouse: MediaRef
}) {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-3xl border border-border shadow-xl shadow-primary/5">
        <div className="relative aspect-[4/3]">
          <MarketingImage
            src={poster.src}
            alt={poster.alt}
            fill
            priority
            remountKey={poster.cacheKey}
            className="animate-ken-burns-slow object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-transparent" aria-hidden="true" />
        </div>
      </div>

      <div className="absolute -bottom-5 -left-4 w-28 overflow-hidden rounded-2xl border-2 border-background shadow-lg sm:-left-6 sm:w-36">
        <div className="relative aspect-square">
          <MarketingImage src={harvest.src} alt={harvest.alt} fill sizes="144px" remountKey={harvest.cacheKey} className="animate-ken-burns-alt object-cover" />
        </div>
      </div>

      <div className="absolute -right-3 -top-4 w-32 overflow-hidden rounded-2xl border-2 border-background shadow-lg sm:-right-5 sm:w-40">
        <div className="relative aspect-[4/3]">
          <MarketingImage src={packhouse.src} alt={packhouse.alt} fill sizes="160px" remountKey={packhouse.cacheKey} className="object-cover" />
        </div>
      </div>
    </div>
  )
}
