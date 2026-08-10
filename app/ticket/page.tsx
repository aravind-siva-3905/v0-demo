import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { CheckCircle2 } from 'lucide-react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { endTime, parseShowtime } from '@/lib/data'
import { bookingCode, buildAuditorium, findSeats, seatPrice, TIERS } from '@/lib/seats'

export const metadata: Metadata = {
  title: 'Your tickets — AURELIA',
  description: 'Booking confirmed. Show this stub at the door.',
  robots: { index: false },
}

const BOOKING_FEE = 1.5

function Barcode({ code }: { code: string }) {
  const bars = Array.from({ length: 52 }, (_, i) => {
    const c = code.charCodeAt(i % code.length) + i * 7
    return (c % 3) + 1
  })
  return (
    <div aria-hidden="true" className="flex h-12 items-end gap-[2px]">
      {bars.map((w, i) => (
        <span
          key={i}
          className="h-full bg-foreground/85"
          style={{ width: `${w}px`, opacity: w === 1 ? 0.5 : 1 }}
        />
      ))}
    </div>
  )
}

export default async function TicketPage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string; seats?: string }>
}) {
  const { s, seats: seatParam } = await searchParams
  if (!s || !seatParam) notFound()

  const parsed = parseShowtime(s)
  if (!parsed) notFound()
  const { movie, showtime, day } = parsed

  const requested = seatParam.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8)
  const rows = buildAuditorium(showtime.id)
  const seats = findSeats(rows, requested).filter((seat) => !seat.taken)
  if (!seats.length) notFound()

  const subtotal = seats.reduce((sum, seat) => sum + seatPrice(showtime.price, seat.tier), 0)
  const total = subtotal + BOOKING_FEE
  const code = bookingCode(showtime.id, seats.map((seat) => seat.id))

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
        <div className="animate-rise flex items-center gap-3">
          <CheckCircle2 className="size-6 text-primary" aria-hidden="true" />
          <p className="text-[11px] font-bold tracking-[0.22em] text-primary uppercase">
            Step 3 of 3 — Booking confirmed
          </p>
        </div>

        <h1 className="animate-rise mt-4 font-display text-[clamp(2.25rem,7vw,4.5rem)] leading-[0.9] tracking-tight text-balance uppercase [animation-delay:80ms]">
          You&apos;re in. Seat{seats.length > 1 ? 's' : ''}{' '}
          <span className="text-primary">{seats.map((seat) => seat.id).join(' · ')}</span>
        </h1>

        {/* ------------------------------- Ticket stub ------------------------------ */}
        <article className="animate-rise mt-10 overflow-hidden rounded-xl bg-card ring-1 ring-border shadow-[0_40px_100px_-40px_oklch(0_0_0/0.9)] [animation-delay:160ms]">
          <div className="relative grid sm:grid-cols-[1fr_1px_16rem]">
            <div className="film-grain relative isolate p-6 sm:p-8">
              <div className="absolute inset-0 -z-10">
                <Image
                  src={movie.poster || '/placeholder.svg'}
                  alt=""
                  fill
                  sizes="60vw"
                  className="object-cover opacity-25 blur-md"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-card via-card/85 to-card/70" />
              </div>

              <p className="text-[10px] font-bold tracking-[0.28em] text-primary uppercase">
                Aurelia Cinemas · Kings Cross
              </p>
              <h2 className="mt-3 font-display text-3xl leading-none tracking-wide uppercase sm:text-4xl">
                {movie.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {movie.certificate} · {movie.genres.join(' / ')}
              </p>

              <dl className="mt-7 grid grid-cols-2 gap-5 text-sm sm:grid-cols-3">
                {[
                  { label: 'Date', value: `${day.weekday} ${day.dayNum} ${day.month}` },
                  {
                    label: 'Time',
                    value: `${showtime.time} — ${endTime(showtime.time, movie.runtime)}`,
                  },
                  { label: 'Hall', value: showtime.format.hall },
                  { label: 'Format', value: showtime.format.label },
                  { label: 'Seats', value: seats.map((seat) => seat.id).join(', ') },
                  { label: 'Admits', value: String(seats.length) },
                ].map((f) => (
                  <div key={f.label}>
                    <dt className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                      {f.label}
                    </dt>
                    <dd className="mt-1 font-mono font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8">
                <Barcode code={code} />
                <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
                  {code}
                </p>
              </div>
            </div>

            {/* perforation */}
            <div
              aria-hidden="true"
              className="sprocket-edge hidden w-px sm:block"
              style={{ backgroundSize: '1px 22px' }}
            />

            <div className="border-t border-dashed border-border p-6 sm:border-t-0 sm:p-8">
              <h3 className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Paid
              </h3>
              <p className="mt-2 font-display text-4xl leading-none text-primary">
                £{total.toFixed(2)}
              </p>

              <dl className="mt-6 space-y-2 text-[13px]">
                {seats.map((seat) => (
                  <div key={seat.id} className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">
                      {seat.id} · {TIERS[seat.tier].label}
                    </dt>
                    <dd className="font-mono">£{seatPrice(showtime.price, seat.tier).toFixed(2)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-border pt-2">
                  <dt className="text-muted-foreground">Booking fee</dt>
                  <dd className="font-mono">£{BOOKING_FEE.toFixed(2)}</dd>
                </div>
              </dl>

              <p className="mt-6 text-[11px] leading-relaxed text-muted-foreground">
                Doors open 20 minutes before the advertised time. This stub is your entry pass —
                screenshots are fine.
              </p>
            </div>
          </div>
        </article>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-primary px-6 py-3 text-sm font-bold tracking-wide text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
          >
            Book another film
          </Link>
          <Link
            href={`/book/${encodeURIComponent(showtime.id)}`}
            className="inline-flex items-center rounded-full border border-border px-6 py-3 text-sm font-semibold tracking-wide transition-colors hover:border-foreground/40 hover:bg-foreground/5"
          >
            Change seats
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
