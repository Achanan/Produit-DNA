import type { Product } from '../data/types'
import type { Selection } from '../state/stage'
import type { CartLine } from '../state/cart'

export function defaultSelection(p: Product): Selection {
  return {
    colorId: p.variants.colors?.[0]?.id,
    packId: p.variants.packs?.[0]?.id,
    buildId: p.variants.builds?.[0]?.id,
    sizeId: undefined,
    qty: 1,
  }
}

export function unitPrice(p: Product, s: Selection) {
  const build = p.variants.builds?.find((b) => b.id === s.buildId)
  const pack = p.variants.packs?.find((x) => x.id === s.packId)
  return build?.price ?? pack?.price ?? p.price.amount
}

export function missing(p: Product, s: Selection): 'size' | null {
  return p.variants.sizes?.length && !s.sizeId ? 'size' : null
}

export function toLine(p: Product, s: Selection): CartLine {
  const color = p.variants.colors?.find((c) => c.id === s.colorId)
  const size = p.variants.sizes?.find((x) => x.id === s.sizeId)
  const pack = p.variants.packs?.find((x) => x.id === s.packId)
  const build = p.variants.builds?.find((b) => b.id === s.buildId)
  const parts = [build?.name, color?.name, size && `Size ${size.label}`, pack && pack.qty > 1 && `${pack.qty}-pack`].filter(Boolean)
  return {
    key: [p.id, s.buildId, s.colorId, s.sizeId, s.packId].join('|'),
    productId: p.id,
    name: p.name,
    variantLabel: parts.join(' · '),
    unitPrice: unitPrice(p, s),
    qty: s.qty,
    swatch: color?.hex,
  }
}
