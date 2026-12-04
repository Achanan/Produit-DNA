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
      bg: '#FBF1EA', surface: '#FFFAF6', ink: '#33222C', muted: '#6B5561', line: '#EBD9D0',
      accent: '#AD3F66', accentInk: '#FFFFFF', radius: 32,
      dark: { bg: '#1D151B', surface: '#2A2028', ink: '#F8EAEE', muted: '#C9B3BD', line: '#45353F', accent: '#F3A0BC', accentInk: '#2A131D' },
      fontDisplay: FONTS.nunito, fontBody: FONTS.nunito, fontData: FONTS.nunito, displayWeight: 800, displayTracking: '-0.03em',
    },
    motion: { name: 'doux', distance: 40, axis: 'y', blur: 18, stagger: 0.12, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
    modules: ['hero', 'personal-brief', 'sock-comfort-map', 'sock-court', 'sock-resistance', 'sock-size-finder', 'benefits', 'sock-materials', 'official-sheet', 'accessories', 'reviews', 'second-life'],
  },
  'gravel-bike': {
    category: 'gravel-bike',
    label: 'Vélo gravel',
    archetype: 'engineered',
    kicker: 'Fiche technique',
    theme: {
      bg: '#E9EAEC', surface: '#FFFFFF', ink: '#101114', muted: '#50535B', line: '#C5C8CE', accent: '#B93400', accentInk: '#FFFFFF', radius: 0,
      dark: { bg: '#0D0E11', surface: '#16181D', ink: '#F3F4F6', muted: '#A4A8B2', line: '#30343D', accent: '#FF6B2C', accentInk: '#101114' },
      displayWeight: 700, displayStyle: 'italic', displayCase: 'uppercase', displayTracking: '-0.01em',
    },
    motion: { name: 'vitesse', distance: 220, axis: 'x', skew: -14, blur: 0, stagger: 0.04, transition: { type: 'spring', stiffness: 210, damping: 24 } },
    modules: ['hero', 'personal-brief', 'bike-geometry', 'bike-components', 'bike-gears', 'bike-service', 'bike-terrain', 'specs', 'official-sheet', 'accessories', 'reviews', 'second-life'],
  },
  tent: {
    category: 'tent',
    label: 'Tente',
    archetype: 'sheltered',
    kicker: 'Dormir dehors',
    modules: ['hero', 'personal-brief', 'tent-setup', 'tent-weather', 'tent-space', 'specs', 'accessories', 'reviews', 'second-life'],
  },
}
