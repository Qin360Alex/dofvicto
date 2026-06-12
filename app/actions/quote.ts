"use server"

export type QuoteState = {
  success: boolean
  message: string
}

export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  const name = String(formData.get("name") ?? "").trim()
  const phone = String(formData.get("phone") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()
  const product = String(formData.get("product") ?? "").trim()
  const message = String(formData.get("message") ?? "").trim()

  if (!name || !phone) {
    return { success: false, message: "Please provide at least your name and phone number." }
  }

  // Phase 2: persist this lead to the Neon `leads` table via Drizzle.
  // For now we log it server-side so nothing is lost during the marketing-only phase.
  console.log("[v0] New quotation request:", { name, phone, email, product, message })

  return {
    success: true,
    message: `Thanks ${name}! We've received your request and will be in touch shortly.`,
  }
}
