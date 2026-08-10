import Image from 'next/image'
import Link from 'next/link'
import { Play, Star } from 'lucide-react'
import { formatRuntime, type Movie } from '@/lib/data'

export function Hero({ movie }: { movie: Movie }) {
  return (
    <section className="film-grain relative isolate overflow-hidden" aria-labelledby="hero-title">
      {/* backdrop */}
      <div className="absolute inset-0 -z-10">
        <Image
          src={movie.poster || '/placeholder.svg'}
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-110 object-cover object-top opacity-40 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 pt-14 pb-16 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14 lg:pt-20 lg:pb-24">
        <div className="animate-rise">
          <div className="mb-6 flex items-center gap-3">
            <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-primary">
              OPENING WEEK
            </span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground">
              70MM IMAX EXCLUSIVE
            </span>
          </div>

          <h1
            id="hero-title"
            className="marquee-text font-display text-[clamp(3.25rem,10vw,8.5rem)] leading-[0.86] tracking-[-0.01em] text-balance uppercase"
          >
            {movie.title}
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            <span className="text-foreground/90 italic">{movie.tagline}</span> {movie.synopsis}
          </p>

          <dl className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
              <dt className="sr-only">Rating</dt>
              <dd className="font-semibold text-foreground">{movie.score.toFixed(1)}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="sr-only">Runtime</dt>
              <dd>{formatRuntime(movie.runtime)}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="sr-only">Certificate</dt>
              <dd className="border border-border px-1.5 font-mono text-[11px] leading-5">
                {movie.certificate}
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="sr-only">Genres</dt>
              <dd>{movie.genres.join(' · ')}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="sr-only">Director</dt>
              <dd>Dir. {movie.director}</dd>
            </div>
          </dl>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href={`/movie/${movie.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold tracking-wide text-primary-foreground shadow-[0_0_40px_-8px_var(--primary)] transition-transform hover:scale-[1.03] active:scale-95"
            >
              Get tickets
            </Link>
            <Link
              href={`/movie/${movie.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3.5 text-sm font-semibold tracking-wide text-foreground transition-colors hover:border-foreground/40 hover:bg-foreground/5"
            >
              <Play className="size-4" aria-hidden="true" />
              Watch trailer
            </Link>
          </div>
        </div>

        {/* poster */}
        <div className="animate-rise relative mx-auto w-full max-w-sm [animation-delay:120ms] lg:max-w-none">
          <div className="relative aspect-2/3 overflow-hidden rounded-lg ring-1 ring-border shadow-[0_40px_120px_-30px_oklch(0_0_0/0.9)]">
            <Image
              src={movie.poster || '/placeholder.svg'}
              alt={`Poster for ${movie.title}`}
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 40vw"
              className="scale-[1.06] object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}
