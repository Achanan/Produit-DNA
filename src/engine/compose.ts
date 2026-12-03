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

  trace.push({ step: 'Lecture', detail: `6 traits calculés avec la fiche, les options, l'usage et le prix` })
  trace.push({
    step: 'Style',
    detail: archetype.id === decision.id
      ? `${archetype.label} — ${decision.rule}`
      : `${archetype.label} — choisi par ${product.presentation?.archetype ? 'les données' : 'le profil de catégorie'} (l'ADN seul propose ${ARCHETYPES[decision.id].label}: ${decision.rule})`,
  })
  trace.push(
    profile
      ? { step: 'Profil', detail: `Le profil « ${profile.label} » ajoute ses modules` }
      : { step: 'Profil', detail: `Pas de profil : page créée avec l'ADN seul` },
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
      if (a === 'personal-brief') return -1
      if (b === 'personal-brief') return 1
      const ea = emphasis.findIndex((e) => a.includes(e))
      const eb = emphasis.findIndex((e) => b.includes(e))
      return (ea === -1 ? 99 : ea) - (eb === -1 ? 99 : eb)
    })
  }
  trace.push({
    step: 'Composition',
    detail: `${modules.length} modules${dropped.length ? `, ${dropped.length} retirés faute de données (${dropped.join(', ')})` : ''}${emphasis.length ? `, priorité : ${emphasis.map((e) => (e === 'geometry' ? 'géométrie' : e === 'components' ? 'composants' : e)).join(' et ')}` : ''}`,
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
    kicker: profile?.kicker ?? `${archetype.label} par ADN`,
    trace,
  }
}
