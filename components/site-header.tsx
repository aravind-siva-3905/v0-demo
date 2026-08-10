import Link from 'next/link'
import { MapPin, Ticket } from 'lucide-react'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-display text-2xl leading-none tracking-[0.14em] text-foreground transition-colors group-hover:text-primary">
            AURELIA
          </span>
          <span className="size-1.5 translate-y-[-2px] rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {[
            { href: '/#now-showing', label: 'Now Showing' },
            { href: '/#formats', label: 'Formats' },
            { href: '/#venue', label: 'Venue' },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[13px] font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-[13px] text-muted-foreground sm:flex">
            <MapPin className="size-3.5" aria-hidden="true" />
            Kings Cross
          </span>
          <Link
            href="/#now-showing"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] font-semibold tracking-wide text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
          >
            <Ticket className="size-4" aria-hidden="true" />
            Book now
          </Link>
        </div>
      </div>
    </header>
  )
}
