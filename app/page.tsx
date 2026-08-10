import { Armchair, AudioLines, Projector } from 'lucide-react'
import { Hero } from '@/components/hero'
import { MovieCard } from '@/components/movie-card'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { movies } from '@/lib/data'

const formats = [
  {
    icon: Projector,
    name: 'IMAX 70mm',
    detail: '26m × 18m screen, 1.43:1 aspect, dual-projector film.',
    hall: 'Hall 1',
  },
  {
    icon: AudioLines,
    name: 'Dolby Atmos',
    detail: '64 discrete channels with overhead object placement.',
    hall: 'Hall 5',
  },
  {
    icon: Armchair,
    name: 'Recliner Suites',
    detail: 'Ten lie-flat seats on the back two rows of every hall.',
    hall: 'All halls',
  },
]

export default function HomePage() {
  const [featured, ...rest] = movies

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main>
        <Hero movie={featured} />

        <section
          id="now-showing"
          aria-labelledby="now-showing-title"
          className="mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
            <h2
              id="now-showing-title"
              className="font-display text-4xl leading-none tracking-wide uppercase sm:text-5xl"
            >
              Now showing
            </h2>
            <p className="text-[12px] tracking-[0.18em] text-muted-foreground uppercase">
              {movies.length} films · 5 halls · 30 screenings daily
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {[featured, ...rest].map((movie) => (
              <li key={movie.id}>
                <MovieCard movie={movie} />
              </li>
            ))}
          </ul>
        </section>

        <section
          id="formats"
          aria-labelledby="formats-title"
          className="border-y border-border bg-card/40 scroll-mt-20"
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
            <h2
              id="formats-title"
              className="font-display text-4xl leading-none tracking-wide uppercase sm:text-5xl"
            >
              Built for the big one
            </h2>
            <ul className="mt-10 grid gap-px overflow-hidden rounded-lg bg-border sm:grid-cols-3">
              {formats.map(({ icon: Icon, name, detail, hall }) => (
                <li key={name} className="bg-background p-7">
                  <Icon className="size-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-2xl tracking-wide uppercase">{name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                  <p className="mt-4 font-mono text-[11px] tracking-widest text-primary uppercase">
                    {hall}
                  </p>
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
