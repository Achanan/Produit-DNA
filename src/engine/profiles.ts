import type { ArchetypeId, HeroLayout } from './archetypes'
import type { MotionPersonality, Theme } from './theme'
import { FONTS } from './theme'

/**
 * A category profile refines an archetype: it may override the theme, motion
 * and the ordered module list. Categories without a profile still render,
 * composed purely from their archetype.
 */
export interface CategoryProfile {
  category: string
  label: string
  archetype: ArchetypeId
  hero?: HeroLayout
  theme?: Partial<Theme>
  motion?: Partial<MotionPersonality>
  modules: string[]
  /** headline used by the hero kicker */
  kicker: string
}

export const PROFILES: Record<string, CategoryProfile> = {
  socks: {
    category: 'socks',
    label: 'Chaussettes',
    archetype: 'effortless',
    kicker: "L'essentiel du quotidien",
    theme: {
      bg: '#F7F4EE', surface: '#FDFBF7', ink: '#1F1B16', muted: '#665D52', line: '#E3DCD0',
      accent: '#B93818', accentInk: '#FFFFFF', radius: 12,
      dark: { bg: '#1A1613', surface: '#241F1A', ink: '#F3ECE2', muted: '#B5A999', line: '#3C342C', accent: '#F08A63', accentInk: '#1A1613' },
      fontDisplay: FONTS.bricolage, displayWeight: 600,
    },
    modules: ['hero', 'personal-brief', 'sock-comfort-map', 'sock-resistance', 'sock-size-finder', 'benefits', 'sock-materials', 'official-sheet', 'accessories', 'reviews', 'second-life'],
  },
  'gravel-bike': {
    category: 'gravel-bike',
    label: 'Vélo gravel',
    archetype: 'engineered',
    kicker: 'Fiche technique',
    modules: ['hero', 'personal-brief', 'bike-geometry', 'bike-components', 'bike-service', 'bike-terrain', 'specs', 'official-sheet', 'accessories', 'reviews', 'second-life'],
  },
}
