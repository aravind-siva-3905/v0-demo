export type Movie = {
  id: string
  title: string
  tagline: string
  synopsis: string
  poster: string
  certificate: string
  runtime: number
  year: number
  score: number
  genres: string[]
  director: string
  cast: string[]
  accent: string
}

export const movies: Movie[] = [
  {
    id: 'neon-halo',
    title: 'Neon Halo',
    tagline: 'Nobody comes back the same.',
    synopsis:
      'Eighteen months into a solo maintenance rotation on a decaying orbital ring, engineer Ada Sorenson receives a transmission in her own voice — dated four years from now. To answer it she must climb outside the station and into the light.',
    poster: '/posters/neon-halo.png',
    certificate: '12A',
    runtime: 148,
    year: 2026,
    score: 8.7,
    genres: ['Sci-Fi', 'Mystery'],
    director: 'Imani Reyes-Okafor',
    cast: ['Tessa Vance', 'Kwame Adjei', 'Lóa Bergsdóttir'],
    accent: 'oklch(0.83 0.163 79)',
  },
  {
    id: 'velvet-reckoning',
    title: 'Velvet Reckoning',
    tagline: 'Every favour has a receipt.',
    synopsis:
      'In 1947 Los Angeles, a nightclub bookkeeper agrees to launder one last shipment for the man who saved her brother. When the ledger goes missing, the city starts collecting on debts nobody remembers taking.',
    poster: '/posters/velvet-reckoning.png',
    certificate: '15',
    runtime: 131,
    year: 2026,
    score: 8.4,
    genres: ['Noir', 'Crime'],
    director: 'Bertrand Moreau',
    cast: ['Nadia Kessler', 'Roy Halloran', 'Ines Marchetti'],
    accent: 'oklch(0.6 0.2 24)',
  },
  {
    id: 'midnight-circuit',
    title: 'Midnight Circuit',
    tagline: 'Ninety minutes. One grid. No second run.',
    synopsis:
      'A courier with a photographic memory is hired to walk a stolen encryption key across a city that has just switched every camera on. The route exists only in her head — and someone has been rehearsing it with her.',
    poster: '/posters/midnight-circuit.png',
    certificate: '15',
    runtime: 118,
    year: 2026,
    score: 7.9,
    genres: ['Thriller', 'Action'],
    director: 'Ji-woo Han',
    cast: ['Priya Raghunathan', 'Marco Silveira', 'Dex Oyelaran'],
    accent: 'oklch(0.7 0.19 320)',
  },
  {
    id: 'the-last-tide',
    title: 'The Last Tide',
    tagline: 'The sea keeps better records than we do.',
    synopsis:
      'When the last fishing family on a sinking island refuses relocation, their teenage daughter rows out alone to prove the water is still worth staying for. What she finds beneath the swell rewrites her grandfather’s story.',
    poster: '/posters/the-last-tide.png',
    certificate: '12A',
    runtime: 124,
    year: 2026,
    score: 8.1,
    genres: ['Drama', 'Adventure'],
    director: 'Aoife Brennan',
    cast: ['Saoirse Whelan', 'Tomás Ferreira', 'Grete Lind'],
    accent: 'oklch(0.72 0.13 220)',
  },
  {
    id: 'dust-and-iron',
    title: 'Dust & Iron',
    tagline: 'He rode back for the water, not the town.',
    synopsis:
      'A drought-broken cattle town hires a man they once ran out of it. He wants one thing in payment: the deed to a well that shouldn’t still be running.',
    poster: '/posters/dust-and-iron.png',
    certificate: '15',
    runtime: 139,
    year: 2026,
    score: 8.0,
    genres: ['Western', 'Drama'],
    director: 'Cole Ferraday',
    cast: ['Wyatt Brennan', 'Alma Ruiz', 'Judd Kowalski'],
    accent: 'oklch(0.75 0.15 55)',
  },
  {
    id: 'paper-lanterns',
    title: 'Paper Lanterns',
    tagline: 'Let go of something and watch it fly.',
    synopsis:
      'On the night of the lantern festival, a boy who has stopped speaking discovers that every wish he releases comes back as a memory belonging to somebody else in the valley.',
    poster: '/posters/paper-lanterns.png',
    certificate: 'U',
    runtime: 102,
    year: 2026,
    score: 8.9,
    genres: ['Animation', 'Family'],
    director: 'Hana Mizushima',
    cast: ['Yuki Tanabe', 'Rin Kobayashi', 'Elena Park'],
    accent: 'oklch(0.8 0.13 165)',
  },
]

export function getMovie(id: string): Movie | undefined {
  return movies.find((m) => m.id === id)
}

/* ---------------------------------- Format --------------------------------- */

export type Format = {
  key: string
  label: string
  hall: string
  basePrice: number
  blurb: string
}

const FORMATS: Format[] = [
  {
    key: 'std',
    label: 'Standard',
    hall: 'Hall 3',
    basePrice: 12,
    blurb: '4K laser · 7.1 surround',
  },
  {
    key: 'dolby',
    label: 'Dolby Atmos',
    hall: 'Hall 5',
    basePrice: 16,
    blurb: 'Object audio · 64 channels',
  },
  {
    key: 'imax',
    label: 'IMAX 70mm',
    hall: 'Hall 1',
    basePrice: 23,
    blurb: '1.43:1 · 26m screen',
  },
]

const SLOTS: { time: string; format: string }[] = [
  { time: '10:15', format: 'std' },
  { time: '13:00', format: 'dolby' },
  { time: '16:30', format: 'imax' },
  { time: '19:45', format: 'imax' },
  { time: '22:30', format: 'std' },
]

export const DAY_COUNT = 6

export type Showtime = {
  id: string
  movieId: string
  dayIndex: number
  slotIndex: number
  time: string
  format: Format
  price: number
}

export type Day = {
  index: number
  iso: string
  weekday: string
  dayNum: string
  month: string
  label: string
}

function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function getDays(): Day[] {
  const base = startOfToday()
  return Array.from({ length: DAY_COUNT }, (_, i) => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return {
      index: i,
      iso: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase(),
      dayNum: String(d.getDate()).padStart(2, '0'),
      month: d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
      label:
        i === 0
          ? 'Today'
          : i === 1
            ? 'Tomorrow'
            : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
    }
  })
}

function priceFor(format: Format, slotIndex: number, dayIndex: number) {
  let price = format.basePrice
  if (slotIndex === 0) price -= 3 // early bird
  if (slotIndex === 3) price += 2 // prime time
  const weekend = new Date(startOfToday().getTime() + dayIndex * 86400000).getDay()
  if (weekend === 0 || weekend === 6) price += 2
  return price
}

export function showtimeId(movieId: string, dayIndex: number, slotIndex: number) {
  return `${movieId}~${dayIndex}~${slotIndex}`
}

export function getShowtimes(movieId: string, dayIndex: number): Showtime[] {
  return SLOTS.map((slot, slotIndex) => {
    const format = FORMATS.find((f) => f.key === slot.format)!
    return {
      id: showtimeId(movieId, dayIndex, slotIndex),
      movieId,
      dayIndex,
      slotIndex,
      time: slot.time,
      format,
      price: priceFor(format, slotIndex, dayIndex),
    }
  })
}

export function parseShowtime(id: string): { movie: Movie; showtime: Showtime; day: Day } | null {
  const [movieId, dayRaw, slotRaw] = decodeURIComponent(id).split('~')
  const dayIndex = Number(dayRaw)
  const slotIndex = Number(slotRaw)
  const movie = getMovie(movieId)
  if (!movie || !Number.isInteger(dayIndex) || !Number.isInteger(slotIndex)) return null
  if (dayIndex < 0 || dayIndex >= DAY_COUNT || slotIndex < 0 || slotIndex >= SLOTS.length) return null
  const showtime = getShowtimes(movieId, dayIndex)[slotIndex]
  const day = getDays()[dayIndex]
  return { movie, showtime, day }
}

export function formatRuntime(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

export function endTime(start: string, runtime: number) {
  const [h, m] = start.split(':').map(Number)
  const total = h * 60 + m + runtime + 20 // 20 min of trailers
  const hh = Math.floor(total / 60) % 24
  return `${String(hh).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
