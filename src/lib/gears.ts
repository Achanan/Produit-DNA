import type { BikeDetails, Product } from '../data/types'

/** Chainring, smallest and biggest cog, and the speed they give: all from the official sheet. */
export function gearsOf(p: Product) {
  const d = p.details as BikeDetails
  const items = p.specs.flatMap((g) => g.items)
  const ring = Number(items.find((i) => i.label === 'Plateau')?.value)
  const cogs = String(items.find((i) => i.label === 'Cassette')?.value ?? '').match(/(\d+)–(\d+)/)
  if (!ring || !cogs) return null
  const round = (Math.PI * (d.wheelDiameter + 2 * d.tyreWidth)) / 1000
  return { ring, small: +cogs[1], big: +cogs[2], speed: (cog: number, cadence: number) => ((ring / cog) * round * cadence * 60) / 1000 }
}
