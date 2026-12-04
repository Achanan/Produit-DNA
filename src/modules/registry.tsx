import { lazy, type ComponentType } from 'react'
import { Benefits, Features, Specs, Usage } from './generic'
import { Accessories, BikeService, OfficialSheet, PersonalBrief, SecondLife, SmartReviews, SockResistance } from './smart'

/* Category modules are code-split: a sock page never downloads bike geometry code. */
const load = {
  bike: () => import('../categories/bike/modules'),
  tent: () => import('../categories/tent/modules'),
  socks: () => import('../categories/socks/modules'),
}
type Loader = keyof typeof load
const pick = <L extends Loader>(l: L, name: keyof Awaited<ReturnType<(typeof load)[L]>>) =>
  lazy(() => load[l]().then((m) => ({ default: (m as unknown as Record<string, ComponentType>)[name as string] })))

export const MODULES: Record<string, ComponentType> = {
  specs: Specs,
  features: Features,
  benefits: Benefits,
  usage: Usage,
  reviews: SmartReviews,
  'personal-brief': PersonalBrief,
  'official-sheet': OfficialSheet,
  accessories: Accessories,
  'second-life': SecondLife,
  'bike-service': BikeService,
  'sock-resistance': SockResistance,
  'bike-geometry': pick('bike', 'BikeGeometry'),
  'bike-components': pick('bike', 'BikeComponents'),
  'bike-gears': pick('bike', 'BikeGears'),
  'bike-terrain': pick('bike', 'BikeTerrain'),
  'sock-comfort-map': pick('socks', 'SockComfortMap'),
  'sock-size-finder': pick('socks', 'SockSizeFinder'),
  'sock-court': pick('socks', 'SockCourt'),
  'tent-setup': pick('tent', 'TentSetup'),
  'tent-weather': pick('tent', 'TentWeather'),
  'tent-space': pick('tent', 'TentSpace'),
  'sock-materials': pick('socks', 'SockMaterials'),
}
