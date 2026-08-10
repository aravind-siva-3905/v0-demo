import Image from 'next/image'
import Link from 'next/link'
import { Star } from 'lucide-react'
import { formatRuntime, type Movie } from '@/lib/data'

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group relative block focus-visible:outline-none"
      aria-label={`${movie.title} — view showtimes`}
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-lg bg-card ring-1 ring-border transition-all duration-500 group-hover:ring-primary/60 group-focus-visible:ring-2 group-focus-visible:ring-primary">
        <Image
          src={movie.poster || '/placeholder.svg'}
          alt={`Poster for ${movie.title}`}
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
          className="scale-[1.06] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.14]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

        <span className="absolute top-3 left-3 border border-border/80 bg-background/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider backdrop-blur-sm">
          {movie.certificate}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="mb-1.5 flex items-center gap-1.5">
            <Star className="size-3 fill-primary text-primary" aria-hidden="true" />
            <span className="text-[11px] font-bold text-primary">{movie.score.toFixed(1)}</span>
            <span className="text-[11px] text-muted-foreground">
              {formatRuntime(movie.runtime)}
            </span>
          </div>
          <h3 className="font-display text-xl leading-none tracking-wide uppercase">
            {movie.title}
          </h3>
          <p className="mt-1.5 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
            {movie.genres.join(' / ')}
          </p>

          <span className="mt-3 inline-block max-h-0 overflow-hidden text-[12px] font-semibold text-primary opacity-0 transition-all duration-300 group-hover:max-h-6 group-hover:opacity-100">
            Select showtime →
          </span>
        </div>
      </div>
    </Link>
  )
}
