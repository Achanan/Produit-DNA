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
export interface BuildVariant {
  id: string
  name: string
  price: number
  summary: string
  specs: Record<string, string>
}

export interface Variants {
  colors?: ColorVariant[]
  sizes?: SizeVariant[]
  packs?: PackVariant[]
  builds?: BuildVariant[]
}

/* ---------- category-specific details (discriminated by category) ---------- */

export interface BikeGeometryRow {
  size: string
  riderMin: number
  riderMax: number
  stack: number
  reach: number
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
}

export interface ShoeDetails {
  kind: 'shoe'
  heelStack: number
  forefootStack: number
  drop: number
  weightGrams: number
  weightRefSize: string
  cushioning: number
  responsiveness: number
  terrain: { label: string; score: number }[]
  distances: string[]
}

export interface TentDetails {
  kind: 'tent'
  capacity: number
  floor: { length: number; width: number }
  vestibules: number
  peakHeight: number
  packed: { length: number; diameter: number; weightKg: number }
  hydrostaticHead: { fly: number; floor: number }
  pitchSteps: string[]
  pitchMinutes: number
}

export type ProductDetails = BikeDetails | SockDetails | ShoeDetails | TentDetails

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
}

export interface Dataset {
  _meta: { status: 'sample' | 'official'; note: string; currency: string }
  products: Product[]
}
