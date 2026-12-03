import type { Product } from '../data/types'
import type { Selection } from '../state/stage'
import type { CartLine } from '../state/cart'
import { officialPhotos } from './photos'

export function defaultSelection(p: Product): Selection {
  return {
    colorId: p.variants.colors?.[0]?.id,
    packId: p.variants.packs?.[0]?.id,
    sizeId: undefined,
    qty: 1,
  }
}

export function unitPrice(p: Product, s: Selection) {
  const pack = p.variants.packs?.find((x) => x.id === s.packId)
  return pack?.price ?? p.price.amount
}

export function missing(p: Product, s: Selection): 'size' | null {
  return p.variants.sizes?.length && !s.sizeId ? 'size' : null
}

export function toLine(p: Product, s: Selection): CartLine {
  const color = p.variants.colors?.find((c) => c.id === s.colorId)
  const size = p.variants.sizes?.find((x) => x.id === s.sizeId)
  const pack = p.variants.packs?.find((x) => x.id === s.packId)
  const parts = [color?.name, size && `Taille ${size.label}`, pack && `${pack.qty} paires`].filter(Boolean)
  return {
    key: [p.id, s.colorId, s.sizeId, s.packId].join('|'),
    productId: p.id,
    name: p.name,
    variantLabel: parts.join(' · '),
    unitPrice: unitPrice(p, s),
    qty: s.qty,
    photo: officialPhotos(p.id, s.colorId)[0],
  }
}
