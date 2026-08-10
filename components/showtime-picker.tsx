'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Day, Showtime } from '@/lib/data'

type Props = {
  days: Day[]
  showtimesByDay: Showtime[][]
  endTimes: string[][]
}

export function ShowtimePicker({ days, showtimesByDay, endTimes }: Props) {
  const [active, setActive] = useState(0)
  const showtimes = showtimesByDay[active]

  const grouped = showtimes.reduce<Record<string, { showtime: Showtime; ends: string }[]>>(
    (acc, showtime, i) => {
      const key = showtime.format.label
      acc[key] = acc[key] ?? []
      acc[key].push({ showtime, ends: endTimes[active][i] })
      return acc
    },
    {},
  )

  return (
    <div>
      {/* Day strip */}
      <div
        role="tablist"
        aria-label="Choose a date"
        className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0"
      >
        {days.map((day) => {
          const selected = day.index === active
          return (
            <button
              key={day.iso}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(day.index)}
              className={`flex min-w-[72px] shrink-0 snap-start flex-col items-center gap-0.5 rounded-md border px-4 py-3 transition-all ${
                selected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            >
              <span className="text-[10px] font-bold tracking-[0.16em]">{day.weekday}</span>
              <span className="font-display text-2xl leading-none">{day.dayNum}</span>
              <span className="text-[10px] tracking-[0.12em]">{day.month}</span>
            </button>
          )
        })}
      </div>

      <p className="mt-5 text-[12px] tracking-[0.18em] text-muted-foreground uppercase">
        {days[active].label} · {showtimes.length} screenings
      </p>

      <div className="mt-4 space-y-px overflow-hidden rounded-lg bg-border">
        {Object.entries(grouped).map(([format, entries]) => (
          <div key={format} className="bg-card/60 p-5 sm:flex sm:items-center sm:gap-6">
            <div className="sm:w-52 sm:shrink-0">
              <h3 className="font-display text-xl tracking-wide uppercase">{format}</h3>
              <p className="text-[11px] tracking-wider text-muted-foreground">
                {entries[0].showtime.format.hall} · {entries[0].showtime.format.blurb}
              </p>
            </div>

            <ul className="mt-4 flex flex-wrap gap-2 sm:mt-0">
              {entries.map(({ showtime, ends }) => (
                <li key={showtime.id}>
                  <Link
                    href={`/book/${encodeURIComponent(showtime.id)}`}
                    className="group flex flex-col items-start rounded-md border border-border bg-background px-4 py-2.5 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_0_24px_-8px_var(--primary)]"
                  >
                    <span className="font-mono text-base leading-none font-semibold tracking-tight transition-colors group-hover:text-primary">
                      {showtime.time}
                    </span>
                    <span className="mt-1 text-[10px] tracking-wider text-muted-foreground">
                      ends {ends} · from £{showtime.price}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-5 flex items-center gap-2 text-[13px] text-muted-foreground">
        <ArrowRight className="size-4 text-primary" aria-hidden="true" />
        Pick a time to open the seat plan. Nothing is charged until you confirm.
      </p>
    </div>
  )
}
