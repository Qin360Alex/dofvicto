import Link from "next/link"
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react"
import { Logo } from "@/components/logo"
import { contact } from "@/lib/produce"
import { hasSecondaryPhone, telHref, whatsappHref } from "@/lib/contact-links"
import { footerSignIn } from "@/lib/site-nav-copy"

const exploreLinks = [
  { href: "/produce", label: "Produce catalog" },
  { href: "/retail", label: "Retail & home" },
  { href: "/wholesale", label: "Wholesale & B2B" },
  { href: "/export", label: "Export buyers" },
  { href: "/about", label: "About us" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact & quotes" },
]

const accountLinks = [
  footerSignIn.buyer,
  footerSignIn.staff,
]

export function SiteFooter({ logoUrl, logoCacheKey }: { logoUrl?: string; logoCacheKey?: string }) {
  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Logo inverted logoUrl={logoUrl} logoCacheKey={logoCacheKey} />
          <p className="max-w-sm text-sm leading-relaxed text-sidebar-foreground/70">
            Quality fruits and vegetables from Kenyan farms and trusted growers — retail, wholesale and export. Fresh.
            Natural. Reliable.
          </p>
          <p className="text-sm font-medium text-sidebar-primary">We plant with nature. We buy from trusted sources.</p>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-sidebar-foreground/70">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-sidebar-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground">
            Contact
          </h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/70">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
              <a href={telHref(contact.phonePrimary)} className="hover:text-sidebar-primary">
                {contact.phonePrimary}
              </a>
            </li>
            {hasSecondaryPhone() && contact.phoneSecondary && (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
                <a href={telHref(contact.phoneSecondary)} className="hover:text-sidebar-primary">
                  {contact.phoneSecondary}
                </a>
              </li>
            )}
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-sidebar-primary"
              >
                WhatsApp {contact.phonePrimary}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
              <a href={`mailto:${contact.email}`} className="hover:text-sidebar-primary">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
              {contact.location}
            </li>
          </ul>
          <ul className="space-y-2 border-t border-sidebar-border pt-4 text-sm text-sidebar-foreground/70">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-sidebar-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-sidebar-foreground/60 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} DOFVICTO Limited. All rights reserved.</p>
          <p>Kenyan fresh produce · Retail &amp; wholesale supply</p>
        </div>
      </div>
    </footer>
  )
}
