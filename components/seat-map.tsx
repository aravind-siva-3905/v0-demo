'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { Loader2, Lock } from 'lucide-react'
import { seatPrice, TIERS, type Seat, type SeatRow, type Tier } from '@/lib/seats'

const MAX_SEATS = 8

const tierRing: Record<Tier, string> = {
  standard: 'ring-border',
  premium: 'ring-primary/35',
  recliner: 'ring-accent/45',
}

export function SeatMap({
  showtimeId,
  rows,
  basePrice,
  bookingFee,
}: {
  showtimeId: string
  rows: SeatRow[]
  basePrice: number
  bookingFee: number
}) {
  const router = useRouter()
  const [selected, setSelected] = useState<string[]>([])
  const [pending, setPending] = useState(false)

  const seatIndex = useMemo(() => {
    const map = new Map<string, Seat>()
    for (const r of rows) for (const s of r.blocks.flat()) map.set(s.id, s)
    return map
  }, [rows])

  const chosen = selected.map((id) => seatIndex.get(id)!).filter(Boolean)
  const subtotal = chosen.reduce((sum, s) => sum + seatPrice(basePrice, s.tier), 0)
  const fees = chosen.length ? bookingFee : 0
  const total = subtotal + fees
  const atLimit = selected.length >= MAX_SEATS

  function toggle(seat: Seat) {
    if (seat.taken) return
    setSelected((prev) => {
      if (prev.includes(seat.id)) return prev.filter((s) => s !== seat.id)
      if (prev.length >= MAX_SEATS) return prev
      return [...prev, seat.id].sort((a, b) =>
        a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }),
      )
    })
  }

  function confirm() {
    if (!selected.length) return
    setPending(true)
    router.push(
      `/ticket?s=${encodeURIComponent(showtimeId)}&seats=${encodeURIComponent(selected.join(','))}`,
    )
  }

  const byTier = chosen.reduce<Record<string, number>>((acc, s) => {
    acc[s.tier] = (acc[s.tier] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-12">
      {/* -------------------------------- Auditorium ------------------------------- */}
      <div className="relative isolate overflow-hidden rounded-xl border border-border bg-card/40 px-3 pt-8 pb-10 sm:px-8">
        {/* projector beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-t from-transparent via-primary/6 to-primary/16 [animation:beam-flicker_5s_ease-in-out_infinite] [clip-path:polygon(46%_100%,54%_100%,100%_6%,0_6%)]"
        />

        {/* screen */}
        <div className="mx-auto max-w-2xl">
          <div className="h-2.5 w-full rounded-[50%] bg-gradient-to-r from-primary/25 via-primary to-primary/25 shadow-[0_0_50px_0_var(--primary)]" />
          <p className="mt-3 text-center text-[10px] font-bold tracking-[0.42em] text-primary/70 uppercase">
            Screen
          </p>
        </div>

        {/* rows */}
        <div className="mt-10 flex flex-col items-center gap-2 sm:gap-2.5">
          {rows.map((row) => (
            <div
              key={row.row}
              className="flex w-full items-center justify-center gap-1.5 sm:gap-3"
            >
              <span className="w-3 shrink-0 text-right font-mono text-[10px] text-muted-foreground sm:w-4">
                {row.row}
              </span>

              <div className="flex w-full max-w-[19rem] items-center justify-center gap-2 sm:max-w-[34rem] sm:gap-6">
                {row.blocks.map((block, bi) => (
                  <div key={bi} className="flex gap-[3px] sm:gap-1.5">
                    {block.map((seat) => {
                      const isSelected = selected.includes(seat.id)
                      const label = `Seat ${seat.id}, ${TIERS[seat.tier].label}, £${seatPrice(
                        basePrice,
                        seat.tier,
                      )}${seat.taken ? ', unavailable' : ''}`
                      return (
                        <button
                          key={seat.id}
                          type="button"
                          title={label}
                          aria-label={label}
                          aria-pressed={isSelected}
                          disabled={seat.taken || (atLimit && !isSelected)}
                          onClick={() => toggle(seat)}
                          className={[
                            'size-[13px] rounded-t-[4px] rounded-b-sm ring-1 transition-all duration-150 sm:size-6 sm:rounded-t-md',
                            row.tier === 'recliner' ? 'w-5 sm:w-9' : '',
                            seat.taken
                              ? 'cursor-not-allowed bg-foreground/[0.04] ring-foreground/10'
                              : isSelected
                                ? 'scale-110 bg-primary ring-primary shadow-[0_0_16px_-1px_var(--primary)]'
                                : `bg-foreground/25 hover:bg-foreground/45 hover:scale-110 ${tierRing[seat.tier]} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`,
                          ].join(' ')}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>

              <span className="w-4 shrink-0 font-mono text-[10px] text-muted-foreground">
                {row.row}
              </span>
            </div>
          ))}
        </div>

        {/* legend */}
        <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[11px] text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="size-3.5 rounded-t-md rounded-b-sm bg-foreground/25 ring-1 ring-border" />
            Available
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3.5 rounded-t-md rounded-b-sm bg-primary ring-1 ring-primary" />
            Selected
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3.5 rounded-t-md rounded-b-sm bg-foreground/[0.04] ring-1 ring-foreground/10" />
            Taken
          </li>
          {(Object.keys(TIERS) as Tier[]).map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span
                className={`size-3.5 rounded-t-md rounded-b-sm bg-foreground/10 ring-1 ${tierRing[t]}`}
              />
              {TIERS[t].label} £{seatPrice(basePrice, t)}
            </li>
          ))}
        </ul>
      </div>

      {/* --------------------------------- Summary -------------------------------- */}
      <aside
        aria-label="Order summary"
        className="sticky bottom-0 z-40 -mx-5 rounded-t-xl border-t border-border bg-background/95 px-5 py-5 backdrop-blur-xl sm:mx-0 sm:rounded-xl sm:border lg:top-20 lg:bottom-auto"
      >
        <h2 className="hidden font-display text-2xl leading-none tracking-wide uppercase lg:block">
          Your seats
        </h2>

        {chosen.length === 0 ? (
          <p className="hidden text-sm leading-relaxed text-muted-foreground lg:mt-3 lg:block">
            Tap the seat plan to choose up to {MAX_SEATS} seats. Premium rows sit in the centre of
            the room; recliners are the wide seats at the back.
          </p>
        ) : (
          <>
            <ul className="flex flex-wrap gap-1.5 lg:mt-4">
              {chosen.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => toggle(s)}
                    aria-label={`Remove seat ${s.id}`}
                    className="rounded-md bg-primary/15 px-2 py-1 font-mono text-[12px] font-semibold text-primary ring-1 ring-primary/40 transition-colors hover:bg-accent/20 hover:text-accent hover:ring-accent/50"
                  >
                    {s.id} ×
                  </button>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 text-sm lg:mt-5 lg:border-t lg:border-border lg:pt-4">
              {(Object.keys(byTier) as Tier[]).map((t) => (
                <div key={t} className="hidden justify-between gap-4 lg:flex">
                  <dt className="text-muted-foreground">
                    {TIERS[t].label} × {byTier[t]}
                  </dt>
                  <dd className="font-mono">£{(seatPrice(basePrice, t) * byTier[t]).toFixed(2)}</dd>
                </div>
              ))}
              <div className="hidden justify-between gap-4 lg:flex">
                <dt className="text-muted-foreground">Booking fee</dt>
                <dd className="font-mono">£{fees.toFixed(2)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 lg:border-t lg:border-border lg:pt-3">
                <dt className="text-[11px] font-bold tracking-[0.18em] uppercase">
                  Total
                  <span className="ml-2 font-mono text-[11px] font-normal tracking-normal normal-case text-muted-foreground lg:hidden">
                    incl. £{fees.toFixed(2)} fee
                  </span>
                </dt>
                <dd className="font-display text-3xl leading-none text-primary">
                  £{total.toFixed(2)}
                </dd>
              </div>
            </dl>
          </>
        )}

        <button
          type="button"
          onClick={confirm}
          disabled={!chosen.length || pending}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold tracking-wide text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:hover:scale-100"
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Reserving…
            </>
          ) : chosen.length ? (
            <>
              <Lock className="size-4" aria-hidden="true" />
              Confirm {chosen.length} {chosen.length === 1 ? 'seat' : 'seats'}
            </>
          ) : (
            'Select a seat to continue'
          )}
        </button>

        <p aria-live="polite" className="mt-3 text-center text-[11px] text-muted-foreground">
          {atLimit
            ? `Maximum ${MAX_SEATS} seats per booking.`
            : 'Free exchange up to 2 hours before curtain.'}
        </p>
      </aside>
    </div>
  )
}
