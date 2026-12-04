import { officialOf, products } from '../data'

/** Photos of the chosen colour, in the order of the organizers' JSON. */
export function officialPhotos(id: string, colorId?: string): string[] {
  const all = officialOf(id)?.images ?? {}
  return all[colorId ?? ''] ?? Object.values(all)[0] ?? products.find((p) => p.id === id)?.media.images ?? []
}
