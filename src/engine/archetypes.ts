import { FONTS, type MotionPersonality, type Theme } from './theme'
import type { DNA } from './dna'

export type ArchetypeId = 'effortless' | 'engineered' | 'kinetic' | 'expedition'
export type HeroLayout = 'split' | 'blueprint' | 'poster' | 'editorial'

export interface Archetype {
  id: ArchetypeId
  label: string
  description: string
  hero: HeroLayout
  theme: Theme
  motion: MotionPersonality
  /** generic modules, used when no category profile exists */
  modules: string[]
}

const base = {
  fontBody: FONTS.inter,
  fontData: FONTS.mono,
  displayStyle: 'normal' as const,
  displayCase: 'none' as const,
  displayTracking: '-0.02em',
  displayStretch: '100%',
  scheme: 'light' as const,
}

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  effortless: {
    id: 'effortless',
    label: 'Effortless',
    description: 'Simple product, everyday price: show it big, keep choices obvious, get out of the way.',
    hero: 'split',
    theme: {
      ...base,
      bg: '#F2F5F8', surface: '#FFFFFF', ink: '#14171C', muted: '#5A6470', line: '#DCE2E8',
      accent: '#3643BA', accentInk: '#FFFFFF', radius: 16,
      fontDisplay: FONTS.bricolage, displayWeight: 600,
    },
    motion: { name: 'soft spring', distance: 28, axis: 'y', skew: 0, blur: 0, stagger: 0.06, transition: { type: 'spring', stiffness: 260, damping: 30 } },
    modules: ['hero', 'benefits', 'features', 'usage', 'specs'],
  },
  engineered: {
    id: 'engineered',
    label: 'Engineered',
    description: 'Many specs, considered purchase: lead with measurements, let people inspect and compare.',
    hero: 'blueprint',
    theme: {
      ...base, scheme: 'dark',
      bg: '#0D1013', surface: '#141A1F', ink: '#E6EBEF', muted: '#8E9AA5', line: '#27313A',
      accent: '#C8F031', accentInk: '#0D1013', radius: 2,
      fontDisplay: FONTS.barlow, displayWeight: 600, displayCase: 'uppercase', displayTracking: '0.01em',
    },
    motion: { name: 'precise', distance: 40, axis: 'x', skew: 0, blur: 0, stagger: 0.05, transition: { duration: 0.55, ease: [0.7, 0, 0.2, 1] } },
    modules: ['hero', 'specs', 'features', 'compare', 'usage'],
  },
  kinetic: {
    id: 'kinetic',
    label: 'Kinetic',
    description: 'Performance gear: high contrast, forward motion, the ride before the specs.',
    hero: 'poster',
    theme: {
      ...base,
      bg: '#EDEEE9', surface: '#FFFFFF', ink: '#0B0C0A', muted: '#585C55', line: '#D3D5CE',
      accent: '#0057FF', accentInk: '#FFFFFF', radius: 6,
      fontDisplay: FONTS.archivo, displayWeight: 800, displayStyle: 'italic', displayCase: 'uppercase',
      displayTracking: '-0.01em', displayStretch: '125%',
    },
    motion: { name: 'fast & forward', distance: 60, axis: 'x', skew: -6, blur: 0, stagger: 0.04, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } },
    modules: ['hero', 'features', 'usage', 'specs'],
  },
  expedition: {
    id: 'expedition',
    label: 'Expedition',
    description: 'Used outdoors, trusted in bad weather: calm editorial pace, plan the trip, prove protection.',
    hero: 'editorial',
    theme: {
      ...base,
      bg: '#E9E5DA', surface: '#F5F2EA', ink: '#1E2820', muted: '#5C665C', line: '#CFC9BA',
      accent: '#2F5D3A', accentInk: '#FFFFFF', radius: 10,
      fontDisplay: FONTS.fraunces, displayWeight: 500, displayTracking: '-0.025em',
    },
    motion: { name: 'calm', distance: 18, axis: 'y', skew: 0, blur: 8, stagger: 0.09, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
    modules: ['hero', 'features', 'usage', 'specs', 'benefits'],
  },
}

export interface ArchetypeDecision {
  id: ArchetypeId
  rule: string
}

/** Ordered rules. First match wins; the rule text is shown to users in the DNA readout. */
export function chooseArchetype(dna: DNA): ArchetypeDecision {
  const t = dna.technicality.value
  const i = dna.investment.value
  if (t > 0.6 && i > 0.6) return { id: 'engineered', rule: `technicality ${t} > 0.6 and investment ${i} > 0.6` }
  if (dna.exposure.value > 0.7) return { id: 'expedition', rule: `exposure ${dna.exposure.value} > 0.7` }
  if (dna.performance.value > 0.6) return { id: 'kinetic', rule: `performance ${dna.performance.value} > 0.6` }
  return { id: 'effortless', rule: 'no high-intensity trait — default to effortless' }
}
