"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, Phone } from "lucide-react"
import { LogoClient } from "@/components/logo-client"
import { Button } from "@/components/ui/button"
import { contact } from "@/lib/produce"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/produce", label: "Produce" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/export", label: "Export" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="DOFVICTO Limited home">
          <LogoClient priority />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "text-primary"
                  : "text-foreground/80",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={`tel:${contact.phonePrimary.replace(/\s/g, "")}`}
            className="hidden items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary xl:flex"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {contact.phonePrimary}
          </a>
          <Link
            href="/login?callbackUrl=/portal"
            className="text-sm font-medium text-foreground/70 transition-colors hover:text-primary"
          >
            Customer login
          </Link>
          <Link
            href="/login"
            className="hidden text-sm font-medium text-foreground/50 transition-colors hover:text-primary 2xl:inline"
          >
            Staff
          </Link>
          <Button nativeButton={false} render={<Link href="/contact" />}>
            Get a quote
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 text-foreground lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-base font-medium transition-colors hover:bg-secondary hover:text-primary",
                  pathname === link.href ? "bg-secondary text-primary" : "text-foreground/80",
                )}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login?callbackUrl=/portal"
              className="rounded-md px-3 py-2 text-base font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
              onClick={() => setOpen(false)}
            >
              Customer login
            </Link>
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-base font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
              onClick={() => setOpen(false)}
            >
              Staff portal
            </Link>
            <Button
              nativeButton={false}
              render={<Link href="/contact" onClick={() => setOpen(false)} />}
              className="mt-2"
            >
              Get a quote
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
