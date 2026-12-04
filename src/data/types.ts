export type FeatureKind = 'comfort' | 'performance' | 'durability' | 'protection' | 'sustainability' | 'practical'

export interface SpecItem {
  label: string
  value: string | number
  unit?: string
}
export interface SpecGroup {
  group: string
  items: SpecItem[]
}

export interface ColorVariant {
  id: string
  name: string
  hex: string
  /** optional secondary colour used by illustrations */
  hex2?: string
}
export interface SizeVariant {
  id: string
  label: string
  hint?: string
  inStock?: boolean
}
export interface PackVariant {
  id: string
  qty: number
  price: number
}
export interface Variants {
  colors?: ColorVariant[]
  sizes?: SizeVariant[]
  packs?: PackVariant[]
}

/* ---------- category-specific details (discriminated by category) ---------- */

export interface BikeGeometryRow {
  size: string
  riderMin: number
  riderMax: number
  stack: number
  reach: number
  topTube: number
  seatTube: number
  headTubeLength: number
  headTubeAngle: number
  seatTubeAngle: number
  chainstay: number
  wheelbase: number
  bbDrop: number
}
export interface BikeComponent {
  id: 'frame' | 'drivetrain' | 'brakes' | 'wheels' | 'cockpit' | 'fork'
  name: string
  summary: string
  specs: SpecItem[]
}
export interface BikeDetails {
  kind: 'bike'
  wheelDiameter: number
  tyreWidth: number
  geometry: BikeGeometryRow[]
  components: BikeComponent[]
  terrain: { label: string; score: number }[]
}

export interface SockDetails {
  kind: 'socks'
  height: 'invisible' | 'low' | 'mid' | 'high'
  zones: { id: 'toe' | 'heel' | 'arch' | 'cuff' | 'sole'; label: string; body: string }[]
  composition: { material: string; percent: number }[]
  sizeChart: { size: string; shoeEuMin: number; shoeEuMax: number }[]
  care: string[]
  /** demo scores, 1 to 5: how hard each zone works in each sport */
  courts: { sport: string; move: string; zones: Record<'toe' | 'heel' | 'arch' | 'cuff' | 'sole', number>; tip: string }[]
}

export interface TentDetails {
  kind: 'tent'
  width: number; length: number; height: number; bed: number; people: number
  windMax: number; rainLitres: number; rainHours: number; dark: number
  pack: { w: number; h: number; d: number; kg: number }
  steps: { title: string; body: string }[]
}

export type ProductDetails = BikeDetails | SockDetails | TentDetails

export interface Product {
  id: string
  name: string
  brand: string
  category: string
  sport: string
  tagline: string
  description: string
  price: { amount: number; currency: string; compareAt?: number }
  rating?: { average: number; count: number }
  audience: { level: 'beginner' | 'all' | 'enthusiast' | 'expert'; who: string[] }
  usage: {
    intensity: 'light' | 'moderate' | 'intense'
    environment: 'indoor' | 'road' | 'mixed' | 'trail' | 'outdoor' | 'water'
    scenarios: string[]
  }
  attributes: Record<string, string | number | boolean>
  specs: SpecGroup[]
  features: { title: string; body: string; kind: FeatureKind }[]
  benefits: string[]
  variants: Variants
  media: { alt: string; images?: string[] }
  presentation?: { profile?: string; archetype?: string; emphasis?: string[] }
  details?: ProductDetails
  /** article number, for products outside the organizers' files */
  ref?: string
  aftercare?: { guarantee: string; maintenance: string }
  /** public page the figures were read on */
  source?: { label: string; url: string; read: string }
  /** true when price, stock, rating and composition come from the official Decathlon file */
  official?: boolean
  accessories?: { name: string; why: string; when: string[]; ref?: string }[]
  /** demo reviews: the official files only hold the average and the count */
  reviews?: Review[]
  museum?: { room: string; title: string; story: string; lesson: string }
}

export type Level = 'debutant' | 'regulier' | 'expert'
export interface Review {
  author: string
  rating: number
  level: Level
  days: number
  text: string
}

export interface Dataset {
  _meta: { status: 'sample' | 'official'; note: string; currency: string }
  products: Product[]
}
