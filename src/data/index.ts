import raw from './products.json'
import type { Dataset, Product } from './types'

import rawOfficial from './official.json'

const dataset = raw as unknown as Dataset

export interface Official {
  source: string; ref: string; updated: string; label: string; price: number; initial?: number; itemQuantity: number
  rating: { average: number; count: number }
  colors: { id: string; name: string; hex: string }[]
  stock: Record<string, Record<string, { stores: number; online: boolean }>>
  sizes: string[]
  composition: { material: string; percent: number }[]
  care: string[]
  images: Record<string, string[]>
  catchline: string; designedFor: string
  texts: { title: string; body: string }[]
  sports: string[]
  benefits: { label: string; value: string }[]
  guarantee: string; labTests: string; maintenance: string; manual: string | null; co2: number | null
  /** page of each colour, null when the file gives none */
  spareParts: Record<string, string | null>
}
const official = rawOfficial as unknown as Record<string, Official>
export const officialOf = (id: string): Official | undefined => official[id]

/** Official values always win over the hand-written catalogue. */
function withOfficial(p: Product): Product {
  const o = official[p.id]
  if (!o) return p
  const d = p.details
  const rows = d?.kind === 'bike' ? d.geometry : []
  return {
    ...p,
    price: { ...p.price, amount: o.price, ...(d?.kind === 'bike' && o.initial ? { compareAt: o.initial } : {}) },
    rating: o.rating,
    variants: {
      ...p.variants,
      colors: o.colors.map((c) => ({ ...c, hex2: d?.kind === 'socks' ? '#8A8F98' : undefined })),
      sizes: o.sizes.map((id) => {
        const r = rows.find((x) => x.size === id)
        return { id, label: id, hint: r ? `${r.riderMin}–${r.riderMax} cm` : undefined, inStock: Object.values(o.stock).some((s) => s[id]?.online) }
      }),
      packs: p.variants.packs?.map((_, i) => ({ id: `l${i + 1}`, qty: o.itemQuantity * (i + 1), price: Math.round(o.price * (i + 1) * 100) / 100 })),
    },
    details: d?.kind === 'socks' ? { ...d, composition: o.composition, care: o.care } : d,
  }
}

function validate(p: Product): string[] {
  const errs: string[] = []
  if (!p.id || !p.name) errs.push('missing id/name')
  if (typeof p.price?.amount !== 'number') errs.push('price.amount must be a number')
  if (!Array.isArray(p.specs)) errs.push('specs must be an array')
  if (!p.variants) errs.push('variants missing')
  return errs
}

export const products: Product[] = dataset.products.filter((p) => {
  const errs = validate(p)
  if (errs.length && import.meta.env.DEV) console.warn(`[dataset] skipped ${p.id}:`, errs)
  return errs.length === 0
}).map(withOfficial)
export const datasetMeta = dataset._meta
