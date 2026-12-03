import type { Product } from '../data/types'

/** Data requirements per module. A module whose requirement fails is dropped by the engine. */
export const MODULE_RULES: Record<string, (p: Product) => boolean> = {
  hero: () => true,
  specs: (p) => p.specs.length > 0,
  features: (p) => p.features.length > 0,
  benefits: (p) => p.benefits.length > 0,
  usage: (p) => p.usage.scenarios.length > 0,
  reviews: (p) => !!p.rating,
  compare: (p) => (p.variants.builds?.length ?? 0) > 1,
  'sock-comfort-map': (p) => p.details?.kind === 'socks' && p.details.zones.length > 0,
  'sock-size-finder': (p) => p.details?.kind === 'socks' && p.details.sizeChart.length > 0,
  'sock-materials': (p) => p.details?.kind === 'socks' && p.details.composition.length > 0,
  'bike-geometry': (p) => p.details?.kind === 'bike' && p.details.geometry.length > 0,
  'bike-components': (p) => p.details?.kind === 'bike' && p.details.components.length > 0,
  'bike-builds': (p) => (p.variants.builds?.length ?? 0) > 1,
  'bike-terrain': (p) => p.details?.kind === 'bike' && p.details.terrain.length > 0,
  'shoe-ride': (p) => p.details?.kind === 'shoe',
  'shoe-terrain': (p) => p.details?.kind === 'shoe' && p.details.terrain.length > 0,
  'tent-planner': (p) => p.details?.kind === 'tent',
  'tent-weather': (p) => p.details?.kind === 'tent',
  'tent-pitch': (p) => p.details?.kind === 'tent' && p.details.pitchSteps.length > 0,
}
