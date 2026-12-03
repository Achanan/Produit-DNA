import type { Product } from '../data/types'
import { ARCHETYPES, chooseArchetype, type Archetype, type HeroLayout } from './archetypes'
import { sequence, type DNA } from './dna'
import { PROFILES, type CategoryProfile } from './profiles'
import type { MotionPersonality, Theme } from './theme'
import { MODULE_RULES } from './moduleRules'

export interface TraceStep {
  step: string
  detail: string
}

export interface Composition {
  product: Product
  dna: DNA
  archetype: Archetype
  profile?: CategoryProfile
  hero: HeroLayout
  theme: Theme
  motion: MotionPersonality
  modules: string[]
  kicker: string
  trace: TraceStep[]
}

export function compose(product: Product): Composition {
  const trace: TraceStep[] = []
  const dna = sequence(product)

  const decision = chooseArchetype(dna)
  const profileKey = product.presentation?.profile ?? product.category
  const profile = PROFILES[profileKey]

  const archetypeId =
    (product.presentation?.archetype as Archetype['id'] | undefined) ?? profile?.archetype ?? decision.id
  const archetype = ARCHETYPES[archetypeId]

  trace.push({ step: 'Sequenced', detail: `6 traits derived from ${product.specs.length} spec groups, variants, usage and price` })
  trace.push({
    step: 'Archetype',
    detail: archetype.id === decision.id
      ? `${archetype.label} — ${decision.rule}`
      : `${archetype.label} — set by ${product.presentation?.archetype ? 'product data' : 'category profile'} (DNA alone suggests ${ARCHETYPES[decision.id].label}: ${decision.rule})`,
  })
  trace.push(
    profile
      ? { step: 'Profile', detail: `"${profile.label}" profile refines ${archetype.label.toLowerCase()} with category modules` }
      : { step: 'Profile', detail: `No profile for "${product.category}" — composed from DNA alone` },
  )

  const theme: Theme = { ...archetype.theme, ...profile?.theme }
  const motion: MotionPersonality = { ...archetype.motion, ...profile?.motion } as MotionPersonality

  const requested = profile?.modules ?? archetype.modules
  const modules: string[] = []
  const dropped: string[] = []
  for (const id of requested) {
    const rule = MODULE_RULES[id]
    if (!rule || rule(product)) modules.push(id)
    else dropped.push(id)
  }
  // Emphasis from data moves modules forward (after hero), e.g. ["geometry"].
  const emphasis = product.presentation?.emphasis ?? []
  if (emphasis.length) {
    modules.sort((a, b) => {
      if (a === 'hero') return -1
      if (b === 'hero') return 1
      const ea = emphasis.findIndex((e) => a.includes(e))
      const eb = emphasis.findIndex((e) => b.includes(e))
      return (ea === -1 ? 99 : ea) - (eb === -1 ? 99 : eb)
    })
  }
  trace.push({
    step: 'Composed',
    detail: `${modules.length} modules${dropped.length ? `, ${dropped.length} skipped for missing data (${dropped.join(', ')})` : ''}${emphasis.length ? `, emphasis on ${emphasis.join(' & ')}` : ''}`,
  })

  return {
    product,
    dna,
    archetype,
    profile,
    hero: profile?.hero ?? archetype.hero,
    theme,
    motion,
    modules,
    kicker: profile?.kicker ?? `${archetype.label} by DNA`,
    trace,
  }
}
