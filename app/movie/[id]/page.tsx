import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ChevronLeft, Star } from 'lucide-react'
import { ShowtimePicker } from '@/components/showtime-picker'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { DAY_COUNT, endTime, formatRuntime, getDays, getMovie, getShowtimes, movies } from '@/lib/data'
import { MovieCard } from '@/components/movie-card'

export function generateStaticParams() {
  return movies.map((m) => ({ id: m.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const movie = getMovie(id)
  if (!movie) return { title: 'Film not found — AURELIA' }
  return {
    title: `${movie.title} — Showtimes at AURELIA`,
    description: movie.synopsis,
  }
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const movie = getMovie(id)
  if (!movie) notFound()

  const days = getDays()
  const showtimesByDay = Array.from({ length: DAY_COUNT }, (_, i) => getShowtimes(movie.id, i))
  const endTimes = showtimesByDay.map((list) => list.map((s) => endTime(s.time, movie.runtime)))
  const alsoShowing = movies.filter((m) => m.id !== movie.id).slice(0, 5)

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main>
        <section className="film-grain relative isolate overflow-hidden border-b border-border">
          <div className="absolute inset-0 -z-10">
            <Image
              src={movie.poster || '/placeholder.svg'}
              alt=""
              fill
              priority
              sizes="100vw"
              className="scale-110 object-cover object-top opacity-35 blur-3xl"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/85 to-background" />
          </div>

          <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              All films
            </Link>

            <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
              <div className="relative mx-auto aspect-2/3 w-40 overflow-hidden rounded-lg ring-1 ring-border shadow-[0_30px_80px_-30px_oklch(0_0_0/0.9)] sm:w-52 lg:mx-0 lg:w-full">
                <Image
                  src={movie.poster || '/placeholder.svg'}
                  alt={`Poster for ${movie.title}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 208px, 240px"
                  className="object-cover"
                />
              </div>

              <div>
                <h1 className="marquee-text font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.88] tracking-tight text-balance uppercase">
                  {movie.title}
                </h1>
                <p className="mt-3 text-lg text-primary italic">{movie.tagline}</p>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
                    <b className="font-semibold text-foreground">{movie.score.toFixed(1)}</b>/10
                  </span>
                  <span>{formatRuntime(movie.runtime)}</span>
                  <span className="border border-border px-1.5 font-mono text-[11px] leading-5">
                    {movie.certificate}
                  </span>
                  <span>{movie.genres.join(' · ')}</span>
                  <span>{movie.year}</span>
                </div>

                <p className="mt-6 max-w-2xl leading-relaxed text-pretty text-foreground/85">
                  {movie.synopsis}
                </p>

                <dl className="mt-7 grid gap-4 text-sm sm:grid-cols-2 sm:max-w-xl">
                  <div>
                    <dt className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                      Director
                    </dt>
                    <dd className="mt-1">{movie.director}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                      Starring
                    </dt>
                    <dd className="mt-1">{movie.cast.join(', ')}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="showtimes-title"
          className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8"
        >
          <h2
            id="showtimes-title"
            className="font-display text-4xl leading-none tracking-wide uppercase sm:text-5xl"
          >
            Choose your screening
          </h2>
          <div className="mt-8">
            <ShowtimePicker days={days} showtimesByDay={showtimesByDay} endTimes={endTimes} />
          </div>
        </section>

        <section
          aria-labelledby="also-title"
          className="border-t border-border bg-card/40"
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
            <h2
              id="also-title"
              className="font-display text-3xl leading-none tracking-wide uppercase"
            >
              Also on this week
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {alsoShowing.map((m) => (
                <li key={m.id}>
                  <MovieCard movie={m} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
