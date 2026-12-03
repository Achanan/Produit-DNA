import type { Product } from '../data/types'

export type TraitKey = 'technicality' | 'investment' | 'performance' | 'comfort' | 'exposure' | 'configurability'

export interface Trait {
  key: TraitKey
  label: string
  value: number // 0..1
  why: string
}

export type DNA = Record<TraitKey, Trait>

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const round = (n: number) => Math.round(n * 100) / 100

const LEVEL = { beginner: 0.15, all: 0.3, enthusiast: 0.7, expert: 0.95 } as const
const INTENSITY = { light: 0.1, moderate: 0.4, intense: 0.85 } as const
const ENV = { indoor: 0.05, road: 0.35, mixed: 0.6, trail: 0.75, outdoor: 0.9, water: 0.5 } as const

/**
 * Derives six normalized traits from product data only.
 * Nothing here is category-aware: the same rules read a sock, a bike or a product
 * from a category that does not exist yet.
 */
export function sequence(p: Product): DNA {
  const specCount = p.specs.reduce((n, g) => n + g.items.length, 0)
  const detailRichness = p.details
    ? Object.values(p.details).filter((v) => Array.isArray(v) && v.length > 3).length
    : 0
  const technicality = clamp((specCount / 18) * 0.6 + Math.min(detailRichness, 2) * 0.2)

  const investment = clamp(Math.log10(Math.max(p.price.amount, 1)) / Math.log10(2500))

  const performance = clamp(LEVEL[p.audience.level] * 0.6 + INTENSITY[p.usage.intensity] * 0.4)

  const kinds = p.features.map((f) => f.kind)
  const comfort = clamp(kinds.filter((k) => k === 'comfort').length / Math.max(kinds.length, 1) + 0.1)

  const exposure = ENV[p.usage.environment]

  const v = p.variants
  const dims = [v.colors?.length, v.sizes?.length, v.packs?.length, v.builds?.length].filter(Boolean) as number[]
  const configurability = clamp(dims.reduce((s, n) => s + Math.log2(n + 1), 0) / 9)

  return {
    technicality: {
      key: 'technicality', label: 'Technicality', value: round(technicality),
      why: `${specCount} spec values, ${detailRichness} rich data sets`,
    },
    investment: {
      key: 'investment', label: 'Investment', value: round(investment),
      why: `€${p.price.amount.toLocaleString('en-GB')} on a log scale`,
    },
    performance: {
      key: 'performance', label: 'Performance', value: round(performance),
      why: `${p.audience.level} level, ${p.usage.intensity} use`,
    },
    comfort: {
      key: 'comfort', label: 'Comfort', value: round(comfort),
      why: `${kinds.filter((k) => k === 'comfort').length}/${kinds.length} features about comfort`,
    },
    exposure: {
      key: 'exposure', label: 'Exposure', value: round(exposure),
      why: `used ${p.usage.environment === 'water' ? 'in water' : p.usage.environment === 'outdoor' ? 'outdoors' : 'on ' + p.usage.environment}`,
    },
    configurability: {
      key: 'configurability', label: 'Configurability', value: round(configurability),
      why: `${dims.length} variant dimensions`,
    },
  }
}

export const TRAIT_ORDER: TraitKey[] = ['technicality', 'investment', 'performance', 'comfort', 'exposure', 'configurability']
