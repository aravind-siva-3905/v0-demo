import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ChevronLeft } from 'lucide-react'
import { SeatMap } from '@/components/seat-map'
import { SiteHeader } from '@/components/site-header'
import { endTime, formatRuntime, parseShowtime } from '@/lib/data'
import { buildAuditorium, occupancy } from '@/lib/seats'

const BOOKING_FEE = 1.5

export async function generateMetadata({
  params,
}: {
  params: Promise<{ showtimeId: string }>
}): Promise<Metadata> {
  const { showtimeId } = await params
  const parsed = parseShowtime(showtimeId)
  if (!parsed) return { title: 'Screening not found — AURELIA' }
  return {
    title: `Pick seats — ${parsed.movie.title} ${parsed.showtime.time} — AURELIA`,
    description: `Choose your seats for ${parsed.movie.title} in ${parsed.showtime.format.label}.`,
  }
}

export default async function BookPage({ params }: { params: Promise<{ showtimeId: string }> }) {
  const { showtimeId } = await params
  const parsed = parseShowtime(showtimeId)
  if (!parsed) notFound()

  const { movie, showtime, day } = parsed
  const rows = buildAuditorium(showtime.id)
  const house = occupancy(rows)

  const facts = [
    { label: 'Film', value: movie.title },
    { label: 'Date', value: day.label },
    {
      label: 'Time',
      value: `${showtime.time} — ${endTime(showtime.time, movie.runtime)}`,
    },
    { label: 'Format', value: `${showtime.format.label} · ${showtime.format.hall}` },
    { label: 'Runtime', value: `${formatRuntime(movie.runtime)} + 20m trailers` },
    { label: 'Seats left', value: `${house.free} of ${house.total}` },
  ]

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <Link
          href={`/movie/${movie.id}`}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Change showtime
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] text-primary uppercase">
              Step 2 of 3 — Choose seats
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3.75rem)] leading-none tracking-tight uppercase">
              {movie.title}
            </h1>
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            {day.weekday} {day.dayNum} {day.month} · {showtime.time} · {showtime.format.hall}
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-border sm:grid-cols-3 lg:grid-cols-6">
          {facts.map((f) => (
            <div key={f.label} className="bg-card/50 px-4 py-3">
              <dt className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                {f.label}
              </dt>
              <dd className="mt-1 truncate text-sm font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10">
          <SeatMap
            showtimeId={showtime.id}
            rows={rows}
            basePrice={showtime.price}
            bookingFee={BOOKING_FEE}
          />
        </div>
      </main>
    </div>
  )
}
