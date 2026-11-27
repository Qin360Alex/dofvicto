import { whatsappHref } from '@/lib/contact-links'
import { whatsappChip } from '@/lib/site-nav-copy'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { cn } from '@/lib/utils'

type WhatsAppFabProps = {
  className?: string
  message?: string
}

export function WhatsAppFab({ className, message }: WhatsAppFabProps) {
  const href = whatsappHref(message)

  return (
    <div
      className={cn(
        'pointer-events-none fixed z-40',
        'bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))]',
        'sm:bottom-6 sm:right-6',
        className,
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={whatsappChip.ariaLabel}
        className={cn(
          'group pointer-events-auto flex items-center',
          'rounded-full shadow-lg shadow-[#25D366]/25',
          'transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        <span
          className={cn(
            'hidden items-center rounded-l-full bg-[#25D366] py-3 pl-4 pr-1 text-sm font-semibold text-white',
            'sm:flex motion-safe:transition-[padding,margin] sm:group-hover:pr-2',
          )}
        >
          {whatsappChip.label}
        </span>
        <span
          className={cn(
            'relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white',
            'sm:-ml-1 sm:h-[3.25rem] sm:w-[3.25rem]',
          )}
        >
          <span
            className="absolute inset-0 rounded-full bg-[#25D366]/40 motion-safe:animate-pulse motion-reduce:hidden"
            aria-hidden="true"
          />
          <WhatsAppIcon className="relative h-7 w-7 sm:h-7 sm:w-7" />
        </span>
        <span className="sr-only sm:hidden">{whatsappChip.shortLabel}</span>
      </a>
    </div>
  )
}