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
    label: 'Socks',
    archetype: 'effortless',
    kicker: 'Everyday essential',
    theme: {
      bg: '#FFF6EA', surface: '#FFFFFF', ink: '#1B1A17', muted: '#6A6257', line: '#EEDFCB',
      accent: '#C73B19', accentInk: '#FFFFFF', radius: 16, fontDisplay: FONTS.bricolage, displayWeight: 600,
    },
    motion: { name: 'springy, no overshoot', transition: { type: 'spring', stiffness: 300, damping: 30 } },
    modules: ['hero', 'sock-comfort-map', 'sock-size-finder', 'benefits', 'sock-materials', 'reviews'],
  },
  'gravel-bike': {
    category: 'gravel-bike',
    label: 'Gravel bike',
    archetype: 'engineered',
    kicker: 'Technical sheet',
    modules: ['hero', 'bike-geometry', 'bike-components', 'bike-builds', 'bike-terrain', 'specs'],
  },
  'running-shoes': {
    category: 'running-shoes',
    label: 'Running shoes',
    archetype: 'kinetic',
    kicker: 'Ride profile',
    modules: ['hero', 'shoe-ride', 'shoe-terrain', 'features', 'specs', 'reviews'],
  },
  tent: {
    category: 'tent',
    label: 'Tent',
    archetype: 'expedition',
    kicker: 'Field notes',
    modules: ['hero', 'tent-planner', 'tent-weather', 'tent-pitch', 'features', 'specs'],
  },
}
