export type Tier = 'standard' | 'premium' | 'recliner'

export type Seat = {
  id: string
  row: string
  number: number
  tier: Tier
  taken: boolean
}

export type SeatRow = {
  row: string
  tier: Tier
  blocks: Seat[][]
}

export const TIERS: Record<Tier, { label: string; extra: number; note: string }> = {
  standard: { label: 'Standard', extra: 0, note: 'Front & side stalls' },
  premium: { label: 'Premium', extra: 3, note: 'Centre of the sweet spot' },
  recliner: { label: 'Recliner', extra: 7, note: 'Full lie-flat, back rows' },
}

const LAYOUT: { row: string; tier: Tier; blocks: [number, number, number] }[] = [
  { row: 'A', tier: 'standard', blocks: [3, 10, 3] },
  { row: 'B', tier: 'standard', blocks: [3, 10, 3] },
  { row: 'C', tier: 'standard', blocks: [3, 10, 3] },
  { row: 'D', tier: 'premium', blocks: [3, 10, 3] },
  { row: 'E', tier: 'premium', blocks: [3, 10, 3] },
  { row: 'F', tier: 'premium', blocks: [3, 10, 3] },
  { row: 'G', tier: 'premium', blocks: [3, 10, 3] },
  { row: 'H', tier: 'recliner', blocks: [2, 6, 2] },
  { row: 'J', tier: 'recliner', blocks: [2, 6, 2] },
]

/** Small deterministic string hash so occupancy is identical on server and client. */
function hash(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

export function seatPrice(basePrice: number, tier: Tier) {
  return basePrice + TIERS[tier].extra
}

export function buildAuditorium(showtimeId: string, fillBias = 0.32): SeatRow[] {
  return LAYOUT.map(({ row, tier, blocks }) => {
    let n = 0
    const built = blocks.map((count) =>
      Array.from({ length: count }, () => {
        n += 1
        const id = `${row}${n}`
        // centre + premium rows sell first, like a real house
        const heat = tier === 'premium' ? 1.25 : tier === 'recliner' ? 1.0 : 0.75
        return {
          id,
          row,
          number: n,
          tier,
          taken: hash(`${showtimeId}:${id}`) < fillBias * heat,
        } satisfies Seat
      }),
    )
    return { row, tier, blocks: built }
  })
}

export function findSeats(rows: SeatRow[], ids: string[]) {
  const all = rows.flatMap((r) => r.blocks.flat())
  return ids.map((id) => all.find((s) => s.id === id)).filter((s): s is Seat => Boolean(s))
}

export function occupancy(rows: SeatRow[]) {
  const all = rows.flatMap((r) => r.blocks.flat())
  const taken = all.filter((s) => s.taken).length
  return { total: all.length, taken, free: all.length - taken, pct: taken / all.length }
}

export function bookingCode(showtimeId: string, seats: string[]) {
  const raw = `${showtimeId}|${seats.join(',')}`
  const n = Math.floor(hash(raw) * 0xfffff)
  return `AUR-${n.toString(36).toUpperCase().padStart(4, '0')}-${seats.length}${seats[0] ?? ''}`
}
