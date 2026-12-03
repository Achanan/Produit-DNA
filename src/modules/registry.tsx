import { lazy, type ComponentType } from 'react'
import { Benefits, Compare, Features, Reviews, Specs, Usage } from './generic'

/* Category modules are code-split: a sock page never downloads bike geometry code. */
const load = {
  bike: () => import('../categories/bike/modules'),
  socks: () => import('../categories/socks/modules'),
  shoe: () => import('../categories/shoe/modules'),
  tent: () => import('../categories/tent/modules'),
}
type Loader = keyof typeof load
const pick = <L extends Loader>(l: L, name: keyof Awaited<ReturnType<(typeof load)[L]>>) =>
  lazy(() => load[l]().then((m) => ({ default: (m as unknown as Record<string, ComponentType>)[name as string] })))

export const MODULES: Record<string, ComponentType> = {
  specs: Specs,
  features: Features,
  benefits: Benefits,
  usage: Usage,
  reviews: Reviews,
  compare: Compare,
  'bike-builds': Compare,
  'bike-geometry': pick('bike', 'BikeGeometry'),
  'bike-components': pick('bike', 'BikeComponents'),
  'bike-terrain': pick('bike', 'BikeTerrain'),
  'sock-comfort-map': pick('socks', 'SockComfortMap'),
  'sock-size-finder': pick('socks', 'SockSizeFinder'),
  'sock-materials': pick('socks', 'SockMaterials'),
  'shoe-ride': pick('shoe', 'ShoeRide'),
  'shoe-terrain': pick('shoe', 'ShoeTerrain'),
  'tent-planner': pick('tent', 'TentPlanner'),
  'tent-weather': pick('tent', 'TentWeather'),
  'tent-pitch': pick('tent', 'TentPitch'),
}

/** Warm the category chunks once the page is idle so switching never waits on the network. */
export function preloadModules() {
  const run = () => Object.values(load).forEach((l) => l())
  if ('requestIdleCallback' in window) (window as Window).requestIdleCallback(run, { timeout: 2500 })
  else setTimeout(run, 1200)
}
