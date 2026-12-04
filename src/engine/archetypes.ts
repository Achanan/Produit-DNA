import { FONTS, type MotionPersonality, type Theme } from './theme'
import type { DNA } from './dna'

export type ArchetypeId = 'effortless' | 'engineered'
export type HeroLayout = 'split' | 'blueprint'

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
    label: 'Simple',
    description: 'Un produit du quotidien : peu de choix, faciles à comprendre.',
    hero: 'split',
    theme: {
      ...base,
      bg: '#F2F5F8', surface: '#FFFFFF', ink: '#14171C', muted: '#5A6470', line: '#DCE2E8',
      accent: '#3643BA', accentInk: '#FFFFFF', radius: 16,
      dark: { bg: '#12151A', surface: '#1B1F26', ink: '#E8ECF2', muted: '#A3ADBA', line: '#303743', accent: '#9AA5FF', accentInk: '#12151A' },
      fontDisplay: FONTS.bricolage, displayWeight: 600,
    },
    motion: { name: 'calme', distance: 12, axis: 'y', skew: 0, blur: 0, stagger: 0.05, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
    modules: ['hero', 'personal-brief', 'benefits', 'features', 'usage', 'specs'],
  },
  engineered: {
    id: 'engineered',
    label: 'Technique',
    description: 'Un achat important : les mesures et les détails passent devant.',
    hero: 'blueprint',
    theme: {
      ...base,
      bg: '#F4F4F4', surface: '#FFFFFF', ink: '#1A1D1B', muted: '#565B57', line: '#DADCDA',
      accent: '#1F5A41', accentInk: '#FFFFFF', radius: 8,
      dark: { bg: '#111412', surface: '#1A1E1B', ink: '#E9EDEA', muted: '#A0A8A2', line: '#2E3430', accent: '#6FCB9F', accentInk: '#0E1511' },
      fontDisplay: FONTS.barlow, displayWeight: 600, displayTracking: '0',
    },
    motion: { name: 'calme', distance: 12, axis: 'y', skew: 0, blur: 0, stagger: 0.05, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
    modules: ['hero', 'personal-brief', 'specs', 'features', 'usage'],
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
  if (t > 0.6 && i > 0.6) return { id: 'engineered', rule: `technicité ${t} > 0.6 et investissement ${i} > 0.6` }
  return { id: 'effortless', rule: 'aucun trait très élevé, donc style simple' }
}
