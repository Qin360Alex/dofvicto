'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Check, LifeBuoy, X } from 'lucide-react'
import { getHelpArticle } from '@/lib/help/content'
import { GUIDE_PARAMS } from '@/lib/help/links'

type Rect = { top: number; left: number; width: number; height: number }

const PAD = 8

function isVisible(el: Element): boolean {
  const r = el.getBoundingClientRect()
  if (r.width === 0 && r.height === 0) return false
  const style = window.getComputedStyle(el)
  return style.visibility !== 'hidden' && style.display !== 'none'
}

function findTarget(id: string): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-guide="${CSS.escape(id)}"]`))
  return all.find(isVisible) ?? null
}

/**
 * Arrives with ?guide=<data-guide id>&help=<slug>&step=<section.step> from a Help "Take me there"
 * link. Dims the page around the target, explains the step beside it, and gets out of the way
 * as soon as the user acts (the highlight never blocks clicks).
 */
export function GuideSpotlight() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const target = params.get('guide')
  const slug = params.get('help')
  const stepRef = params.get('step')

  const [rect, setRect] = useState<Rect | null>(null)
  const [missing, setMissing] = useState(false)
  const [active, setActive] = useState(false)
  const elRef = useRef<HTMLElement | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardH, setCardH] = useState(160)

  const article = slug ? getHelpArticle(slug) : undefined
  const [si, ti] = (stepRef ?? '').split('.').map((n) => Number(n))
  const step = article && Number.isFinite(si) && Number.isFinite(ti) ? article.sections[si!]?.steps[ti!] : undefined
  const tip = step?.go?.tip ?? step?.text

  const clearParams = useCallback(() => {
    const next = new URLSearchParams(params.toString())
    for (const p of GUIDE_PARAMS) next.delete(p)
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false })
  }, [params, pathname, router])

  const dismiss = useCallback(() => {
    setActive(false)
    setRect(null)
    elRef.current = null
    clearParams()
  }, [clearParams])

  // Locate the target (it may render a moment after navigation).
  useEffect(() => {
    if (!slug) return
    setActive(true)
    setMissing(false)
    setRect(null)
    elRef.current = null
    if (!target) return

    let tries = 0
    let timer = 0
    const look = () => {
      const el = findTarget(target)
      if (el) {
        elRef.current = el
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        window.setTimeout(() => {
          const r = el.getBoundingClientRect()
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
          const focusable = el.matches('a,button,input,select,textarea,[tabindex]') ? el : el.querySelector<HTMLElement>('a,button,input,select,textarea')
          focusable?.focus({ preventScroll: true })
        }, 380)
        return
      }
      if (++tries > 26) setMissing(true)
      else timer = window.setTimeout(look, 150)
    }
    look()
    return () => window.clearTimeout(timer)
  }, [target, slug])

  // Follow the element while scrolling / resizing.
  useEffect(() => {
    if (!active || !target) return
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = elRef.current
        if (!el || !el.isConnected) return
        const r = el.getBoundingClientRect()
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
      })
    }
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [active, target])

  // Acting on the highlighted element (or pressing Escape) ends the tour step.
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss()
    const onPointer = (e: PointerEvent) => {
      const el = elRef.current
      if (el && el.contains(e.target as Node)) window.setTimeout(dismiss, 50)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer, true)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer, true)
    }
  }, [active, dismiss])

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight)
  }, [rect, missing, tip])

  if (!active || !slug || !article) return null

  // Card placement: below the target if there is room, else above; phones dock it at the bottom.
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768
  const isPhone = vw < 640
  let cardStyle: React.CSSProperties
  if (!rect || isPhone) {
    cardStyle = { left: 12, right: 12, bottom: 'calc(5.25rem + env(safe-area-inset-bottom))' }
    if (!isPhone) cardStyle = { left: '50%', bottom: 32, width: 380, transform: 'translateX(-50%)' }
  } else {
    const width = 360
    const below = rect.top + rect.height + PAD + 12
    const fitsBelow = below + cardH < vh - 16
    const top = fitsBelow ? below : Math.max(16, rect.top - PAD - 12 - cardH)
    const left = Math.min(Math.max(16, rect.left), vw - width - 16)
    cardStyle = { top, left, width }
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[65]" aria-live="polite">
      {rect && (
        <div
          className="absolute rounded-xl ring-4 ring-primary/70 transition-all duration-200 ease-out motion-reduce:transition-none"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: '0 0 0 9999px rgb(15 30 22 / 0.42)',
          }}
          aria-hidden="true"
        >
          <span className="absolute -inset-1 animate-ping rounded-xl ring-2 ring-primary/40 motion-reduce:hidden" />
        </div>
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-label="Guide tip"
        className="pointer-events-auto absolute rounded-2xl border border-border bg-card p-4 shadow-2xl"
        style={cardStyle}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <LifeBuoy className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{article.title}</p>
            <p className="mt-0.5 text-sm font-medium leading-snug text-foreground">{tip ?? 'Here is the page this guide was talking about.'}</p>
            {step?.detail && <p className="mt-1 text-xs text-muted-foreground">{step.detail}</p>}
            {missing && (
              <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">
                This item isn’t on screen right now — it appears once there is something to show (e.g. a first record).
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="-mt-1 -mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label="Close guide tip"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link
            href={`/dashboard/help/${article.slug}`}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to guide
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
