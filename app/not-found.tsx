import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'

export default function NotFound() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-5 py-24 sm:px-8">
        <p className="text-[11px] font-bold tracking-[0.22em] text-primary uppercase">
          Reel missing
        </p>
        <h1 className="marquee-text mt-4 font-display text-[clamp(3rem,10vw,7rem)] leading-[0.86] uppercase">
          No such screening
        </h1>
        <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
          That film, showtime or seat selection isn&apos;t in the programme. The projectionist
          suggests starting again from the front of house.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-bold tracking-wide text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
        >
          Back to what&apos;s on
        </Link>
      </main>
    </div>
  )
}
