import type { Product } from '../data/types'

export type TraitKey = 'technicality' | 'investment' | 'performance' | 'comfort' | 'exposure' | 'configurability'

export interface Trait {
  key: TraitKey
  label: string
  value: number // 0..1
  why: string
}

export type DNA = Record<TraitKey, Trait>

const LEVEL_FR = { beginner: 'débutant', all: 'tous', enthusiast: 'confirmé', expert: 'expert' }
const INTENSITY_FR = { light: 'léger', moderate: 'modéré', intense: 'intense' }
const ENV_FR = { indoor: 'intérieur', road: 'route', mixed: 'mixte', trail: 'sentier', outdoor: 'plein air', water: 'eau' }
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
  const dims = [v.colors?.length, v.sizes?.length, v.packs?.length].filter(Boolean) as number[]
  const configurability = clamp(dims.reduce((s, n) => s + Math.log2(n + 1), 0) / 9)

  return {
    technicality: {
      key: 'technicality', label: 'Technicité', value: round(technicality),
      why: `${specCount} caractéristiques, ${detailRichness} tableaux détaillés`,
    },
    investment: {
      key: 'investment', label: 'Investissement', value: round(investment),
      why: `${p.price.amount.toLocaleString('fr-FR')} €, sur une échelle logarithmique`,
    },
    performance: {
      key: 'performance', label: 'Performance', value: round(performance),
      why: `niveau ${LEVEL_FR[p.audience.level]}, usage ${INTENSITY_FR[p.usage.intensity]}`,
    },
    comfort: {
      key: 'comfort', label: 'Confort', value: round(comfort),
      why: `${kinds.filter((k) => k === 'comfort').length}/${kinds.length} points forts sur le confort`,
    },
    exposure: {
      key: 'exposure', label: 'Plein air', value: round(exposure),
      why: `usage : ${ENV_FR[p.usage.environment]}`,
    },
    configurability: {
      key: 'configurability', label: 'Choix', value: round(configurability),
      why: `${dims.length} types d'options`,
    },
  }
}

export const TRAIT_ORDER: TraitKey[] = ['technicality', 'investment', 'performance', 'comfort', 'exposure', 'configurability']
