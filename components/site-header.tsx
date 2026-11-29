"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Phone, X } from "lucide-react"
import { LogoClient } from "@/components/logo-client"
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon"
import { Button } from "@/components/ui/button"
import { BasketButton } from "@/components/basket/basket-button"
import { contact } from "@/lib/produce"
import { telHref, whatsappHref } from "@/lib/contact-links"
import { buyerSignIn } from "@/lib/site-nav-copy"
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
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="DOFVICTO Limited home" className="shrink-0">
          <LogoClient priority />
        </Link>

        <nav className="hidden min-w-0 items-center gap-1 lg:flex xl:gap-1.5" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-2 py-1.5 text-sm font-medium transition-colors hover:bg-muted/60 hover:text-primary",
                  active ? "text-primary" : "text-foreground/75",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 border-l border-border/70 pl-3 lg:flex">
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full",
              "bg-[#25D366]/10 text-[#128C7E] transition-colors hover:bg-[#25D366]/20",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/50 focus-visible:ring-offset-2",
            )}
            aria-label="Message us on WhatsApp"
          >
            <WhatsAppIcon className="h-[1.125rem] w-[1.125rem]" />
          </a>
          <a
            href={telHref(contact.phonePrimary)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-foreground/80",
              "transition-colors hover:bg-muted/60 hover:text-primary",
              "max-xl:w-9 max-xl:justify-center max-xl:px-0",
            )}
            title={contact.phonePrimary}
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden tabular-nums xl:inline">{contact.phonePrimary}</span>
            <span className="sr-only xl:hidden">Call {contact.phonePrimary}</span>
          </a>
          <Button
            nativeButton={false}
            render={<Link href={buyerSignIn.href} title={buyerSignIn.title} />}
            variant="ghost"
            size="sm"
            className="hidden text-foreground/85 sm:inline-flex"
          >
            {buyerSignIn.label}
          </Button>
          <BasketButton showLabel className="ml-1" />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <BasketButton />
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-base font-medium transition-colors hover:bg-secondary hover:text-primary",
                  pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "bg-secondary text-primary"
                    : "text-foreground/80",
                )}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-3 grid gap-2 border-t border-border pt-4">
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                <WhatsAppIcon className="h-5 w-5" />
                Message on WhatsApp
              </a>
              <a
                href={telHref(contact.phonePrimary)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium"
                onClick={() => setOpen(false)}
              >
                <Phone className="h-4 w-4" />
                {contact.phonePrimary}
              </a>
              <Button
                nativeButton={false}
                render={<Link href={buyerSignIn.href} onClick={() => setOpen(false)} />}
                variant="outline"
                className="h-11 w-full justify-center"
              >
                <span className="flex flex-col items-center gap-0.5">
                  <span>{buyerSignIn.label}</span>
                  <span className="text-[11px] font-normal text-muted-foreground">{buyerSignIn.mobileHint}</span>
                </span>
              </Button>
              <Link
                href="/contact?segment=wholesale"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
              >
                Request a wholesale quote
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}