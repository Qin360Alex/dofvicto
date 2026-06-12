import { MessageCircle } from "lucide-react"
import { contact } from "@/lib/produce"

export function WhatsAppFab() {
  const href = `https://wa.me/${contact.whatsappPrimary}?text=${encodeURIComponent(
    "Hello DOFVICTO, I'd like to enquire about fresh produce.",
  )}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with DOFVICTO on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  )
}
