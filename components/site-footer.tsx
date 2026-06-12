import Link from "next/link"
import { MapPin, Phone, Mail } from "lucide-react"
import { Logo } from "@/components/logo"
import { contact } from "@/lib/produce"

export function SiteFooter() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm leading-relaxed text-sidebar-foreground/70">
            Quality fruits and vegetables, from our farms and trusted farmers in Kenya to local and export markets.
          </p>
          <p className="text-sm font-medium text-sidebar-primary">Fresh. Natural. Reliable.</p>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-sidebar-foreground/70">
            <li>
              <Link href="/#produce" className="transition-colors hover:text-sidebar-primary">
                Our Produce
              </Link>
            </li>
            <li>
              <Link href="/#about" className="transition-colors hover:text-sidebar-primary">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/#why-us" className="transition-colors hover:text-sidebar-primary">
                Why Choose Us
              </Link>
            </li>
            <li>
              <Link href="/#quote" className="transition-colors hover:text-sidebar-primary">
                Request a Quote
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground">
            Get in Touch
          </h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/70">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-sidebar-primary" aria-hidden="true" />
              <a href={`tel:${contact.phonePrimary.replace(/\s/g, "")}`} className="hover:text-sidebar-primary">
                {contact.phonePrimary}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-sidebar-primary" aria-hidden="true" />
              <a href={`tel:${contact.phoneSecondary.replace(/\s/g, "")}`} className="hover:text-sidebar-primary">
                {contact.phoneSecondary}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-sidebar-primary" aria-hidden="true" />
              <a href={`mailto:${contact.email}`} className="hover:text-sidebar-primary">
                {contact.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-sidebar-primary" aria-hidden="true" />
              {contact.location}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-sidebar-foreground/60 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} DOFVICTO Limited. All rights reserved.</p>
          <p>We plant with nature. We buy from trusted sources.</p>
        </div>
      </div>
    </footer>
  )
}
