'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogOut, ChevronDown, Home, Loader2, KeyRound, LifeBuoy } from 'lucide-react'
import { signOut } from '@/lib/auth-client'
import { ROLE_LABELS, type Role } from '@/lib/roles'
import { cn } from '@/lib/utils'

type UserMenuProps = {
  name: string
  email: string
  role: Role
}

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  )
}

export function UserMenu({ name, email, role }: UserMenuProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointer(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
        if (items.length === 0) return
        e.preventDefault()
        const idx = items.indexOf(document.activeElement as HTMLElement)
        const next = e.key === 'ArrowDown' ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length
        items[next]?.focus()
      }
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      router.push('/login')
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 max-w-[min(100vw-8rem,16rem)] items-center gap-2 rounded-xl border border-border bg-card px-1.5 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-3 sm:px-2 lg:h-12"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account: ${name}`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
          {getInitials(name)}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block truncate text-sm font-medium text-foreground">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{ROLE_LABELS[role]}</span>
        </span>
        <ChevronDown
          className={cn('mr-1 h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-card shadow-lg"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-medium text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
            <p className="mt-1.5 inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {ROLE_LABELS[role]}
            </p>
          </div>
          <div className="p-1">
            <Link
              href="/dashboard/help"
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground lg:min-h-9"
              onClick={() => setOpen(false)}
            >
              <LifeBuoy className="h-4 w-4" aria-hidden="true" />
              Help & guides
            </Link>
            <Link
              href="/change-password"
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground lg:min-h-9"
              onClick={() => setOpen(false)}
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Change password
            </Link>
            <Link
              href="/"
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground lg:min-h-9"
              onClick={() => setOpen(false)}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Public website
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-destructive outline-none hover:bg-destructive/10 focus-visible:bg-destructive/10 disabled:opacity-60 lg:min-h-9"
              onClick={handleSignOut}
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
