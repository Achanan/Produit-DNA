import type { Product } from '../data/types'

/** Data requirements per module. A module whose requirement fails is dropped by the engine. */
export const MODULE_RULES: Record<string, (p: Product) => boolean> = {
  hero: () => true,
  'personal-brief': () => true,
  'official-sheet': (p) => !!p.official,
  accessories: (p) => !!p.accessories?.length,
  'second-life': () => true,
  'bike-service': (p) => p.details?.kind === 'bike' && !!p.official,
  'sock-resistance': (p) => p.details?.kind === 'socks' && !!p.variants.packs?.length,
  specs: (p) => p.specs.length > 0,
  features: (p) => p.features.length > 0,
  benefits: (p) => p.benefits.length > 0,
  usage: (p) => p.usage.scenarios.length > 0,
  reviews: (p) => !!p.reviews?.length,
  'sock-comfort-map': (p) => p.details?.kind === 'socks' && p.details.zones.length > 0,
  'sock-size-finder': (p) => p.details?.kind === 'socks' && p.details.sizeChart.length > 0,
  'sock-materials': (p) => p.details?.kind === 'socks' && p.details.composition.length > 0,
  'bike-geometry': (p) => p.details?.kind === 'bike' && p.details.geometry.length > 0,
  'bike-components': (p) => p.details?.kind === 'bike' && p.details.components.length > 0,
  'bike-gears': (p) => p.details?.kind === 'bike' && p.specs.some((g) => g.items.some((i) => i.label === 'Cassette')),
  'bike-terrain': (p) => p.details?.kind === 'bike' && p.details.terrain.length > 0,
  'sock-court': (p) => p.details?.kind === 'socks' && p.details.courts.length > 0,
  'tent-setup': (p) => p.details?.kind === 'tent' && p.details.steps.length > 0,
  'tent-weather': (p) => p.details?.kind === 'tent',
  'tent-space': (p) => p.details?.kind === 'tent',
}
