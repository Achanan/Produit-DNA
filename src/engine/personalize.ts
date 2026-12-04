import type { Level, Product, Review } from '../data/types'
import { specValue } from '../lib/format'

/*
 * Contextual engine (level 4). It runs in the browser: no API key, no network, same input → same output.
 * It rewrites content for the reader's level, reads a free-text need, and ranks reviews, always with a reason.
 */

export const LEVELS: { id: Level; label: string }[] = [
  { id: 'debutant', label: 'Débutant' },
  { id: 'regulier', label: 'Régulier' },
  { id: 'expert', label: 'Expert' },
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const TOPICS: { id: string; label: string; re: RegExp }[] = [
  { id: 'confort', label: 'Confort', re: /confort|frottement|position|moelleu|ampoule|irrit|chaud/ },
  { id: 'solidite', label: 'Solidité', re: /solid|resist|lavage|dur(e|able)|cadre|usure/ },
  { id: 'taille', label: 'Taille', re: /taille|petit|grand|pointure|reglage/ },
  { id: 'prix', label: 'Prix', re: /prix|lot|budget|pas cher|economi/ },
  { id: 'performance', label: 'Performance', re: /precis|puissant|frein|poids|montee|vitesse|match|intens|transmission/ },
  { id: 'voyage', label: 'Voyage et terrain', re: /voyage|sacoche|chemin|boue|bikepacking|bivouac|trek|sous-bois/ },
]
export const topicLabel = (id: string) => TOPICS.find((t) => t.id === id)?.label ?? id
export const topicsOf = (text: string) => TOPICS.filter((t) => t.re.test(norm(text))).map((t) => t.id)

/** Words that name a problem or a limit: refusing them shows interest in the topic. */
const PROBLEMS: Record<string, RegExp> = {
  confort: /frottement|ampoule|irrit|chaud/, solidite: /usure/, taille: /petit|grand/, prix: /budget|cher/, performance: /poids/,
}

/**
 * Splits a visitor's request (already normalised) into what is wanted and what is refused.
 * Only for requests: the words of a review are always read as they are.
 */
function splitNegation(t: string): { wanted: string; refused: string } {
  const wanted: string[] = []
  const refused: string[] = []
  const clauses = t.replace(/’/g, "'")
    // Sayings with « pas » that refuse nothing.
    .replace(/\bpas (?:trop |tres |si )?cher(e?s?)\b/g, 'pas_cher')
    .replace(/\bpas (seulement|uniquement|juste|que|mal)\b/g, '$1')
    .replace(/\bsans (souci|probleme|hesiter)\b/g, '')
    // A new clause starts at punctuation, at « mais », or at a new subject.
    .split(/[.;:!?()\n]+|,|\b(?:mais|car|donc|parce que|puisque|par contre|en revanche|plutot(?! que\b))\b|\bet (?=(?:je|tu|il|elle|on|nous|vous)\b|j')|(?=\bje\b|\bj')/)
  let before = false
  for (const raw of clauses) {
    const c = raw.trim()
    if (!c) continue
    // « …, ni sacoches » goes on refusing; so does « …, de voyage » after a refusal.
    if (/^(?:et |ou )?ni\b/.test(c) || (before && /^(?:et |ou )?(?:de |d')/.test(c))) { refused.push(c); before = true; continue }
    before = false
    const ne = c.match(/\b(?:ne\b|n').*?\b(?:pas(?!_)|jamais|plus|aucune?|guere|rien|ni)\b/)
    // « je n'ai jamais fait de vélo » speaks of experience, not of a refusal.
    if (ne && !/\bn'ai (?:encore )?jamais\b/.test(ne[0])) {
      const start = c.slice(0, ne.index)
      // « le bikepacking ne m'intéresse pas » refuses its subject; « je ne veux pas… » has only a pronoun there.
      const subject = !/(?:^|\b)(?:je|j'|tu|il|elle|on|nous|vous|ca|ce|qui)\s*$/.test(start) && start.trim() !== ''
      wanted.push(subject ? '' : start)
      refused.push(subject ? c : c.slice(ne.index))
      before = true
      continue
    }
    const bare = ne ? null : c.match(/\b(?:pas(?!_)|sans|aucune?|ni|au lieu d[eu]?|plutot que|jamais de)\b/)
    if (bare) {
      const from = bare.index!
      // Without « ne », the refusal is short: « sans sacoches pour la route » still wants the road.
      const stop = c.slice(from).search(/\b(?:pour|avec)\b/)
      wanted.push(c.slice(0, from), stop < 0 ? '' : c.slice(from + stop))
      refused.push(stop < 0 ? c.slice(from) : c.slice(from, from + stop))
      before = stop < 0
      continue
    }
    wanted.push(c)
  }
  const text = (x: string[]) => x.filter(Boolean).join(' . ').replace(/pas_cher/g, 'pas cher')
  return { wanted: text(wanted), refused: text(refused) }
}

export interface Need { level?: Level; heightCm?: number; shoe?: number; topics: string[]; scenarios: string[] }

/** Reads a sentence such as « je débute, je mesure 1m78, je veux partir en voyage ». */
export function readNeed(text: string, p: Product): Need {
  const t = norm(text)
  const { wanted, refused } = splitNegation(t)
  const level: Level | undefined = /debut|premier(e|es|s)? (fois|sortie|velo)|novice/.test(wanted) || /jamais (fait|essaye|pratique|roule|joue|eu)/.test(t) ? 'debutant'
    : /expert|competition|course|technique/.test(wanted) ? 'expert' : /regulier|souvent|chaque semaine/.test(wanted) ? 'regulier' : undefined
  const m = t.match(/\b([12])\s*m\s*(\d{2})\b/) ?? t.match(/\b([12])[.,](\d{2})\s*m\b/)
  const cm = t.match(/\b(1[4-9]\d|20\d)\s*cm\b/)
  const heightCm = m ? +m[1] * 100 + +m[2] : cm ? +cm[1] : undefined
  const sh = t.match(/(?:pointure|chausse(?: du)?)\s*:?\s*(\d{2})\b/)
  const words = (s: string) => norm(s).split(/[^a-z]+/).filter((w) => w.length > 4)
  const scenarios = p.usage.scenarios.filter((s) => words(s).some((w) => wanted.includes(w)))
  // « sans ampoule » refuses the problem, so the topic still matters. « sans sacoches » refuses the topic itself.
  const topics = TOPICS.filter((x) => x.re.test(wanted) || (x.re.test(refused) && PROBLEMS[x.id]?.test(refused))).map((x) => x.id)
  return { level, heightCm, shoe: sh ? +sh[1] : undefined, topics, scenarios }
}

/** Size deduced from the need, from the product's own tables. Null when the data does not cover it. */
export function sizeFor(need: Need, p: Product): string | null {
  const d = p.details
  if (d?.kind === 'bike' && need.heightCm) {
    const h = need.heightCm
    const last = d.geometry[d.geometry.length - 1]
    return d.geometry.find((g) => h >= g.riderMin && (h < g.riderMax || (g === last && h <= g.riderMax)))?.size ?? null
  }
  if (d?.kind === 'socks' && need.shoe) return d.sizeChart.find((r) => need.shoe! >= r.shoeEuMin && need.shoe! <= r.shoeEuMax)?.size ?? null
  return null
}

export interface RankedReview extends Review { topics: string[]; why: string[] }

export function rankReviews(list: Review[], level: Level, topics: string[]): RankedReview[] {
  return list
    .map((r) => {
      const own = topicsOf(r.text)
      const hits = own.filter((t) => topics.includes(t))
      const score = (r.level === level ? 3 : 0) + hits.length * 2 + (r.days <= 30 ? 1 : 0)
      const why = [
        ...(r.level === level ? ['même niveau que vous'] : []),
        ...hits.map((t) => `parle de : ${topicLabel(t).toLowerCase()}`),
        ...(r.days <= 30 ? ['avis récent'] : []),
      ]
      return { ...r, topics: own, why, score }
    })
    .sort((a, b) => b.score - a.score || a.days - b.days)
}

/** What people like and what they warn about, counted per topic. */
export function summarize(list: Review[]) {
  const count = (keep: (r: Review) => boolean) => {
    const n: Record<string, number> = {}
    list.filter(keep).forEach((r) => topicsOf(r.text).forEach((t) => { n[t] = (n[t] ?? 0) + 1 }))
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3)
  }
  return { likes: count((r) => r.rating >= 4), warns: count((r) => r.rating <= 3) }
}

/** Plain-language meaning of technical words, used only when the word is in the product's data. */
const GLOSSARY: { re: RegExp; term: string; plain: string }[] = [
  { re: /1 × 12/, term: '1 × 12 vitesses', plain: 'Un seul plateau devant : un seul levier à utiliser pour changer de vitesse.' },
  { re: /11–44T/, term: 'Cassette 11–44', plain: 'Le grand pignon de 44 dents aide à monter les côtes.' },
  { re: /hydraulique/i, term: 'Freins hydrauliques', plain: 'Ils freinent fort sans devoir serrer beaucoup le levier.' },
  { re: /tubeless/i, term: 'Tubeless ready', plain: 'On peut enlever la chambre à air pour limiter les crevaisons.' },
  { re: /6061/, term: 'Aluminium 6061', plain: 'Un métal léger et solide, courant sur les vélos.' },
  { re: /Bouclette/, term: 'Bouclette', plain: 'Un tissu plus épais, plus confortable sous le pied.' },
  { re: /Élasthanne/, term: 'Élasthanne', plain: 'La fibre élastique qui aide la chaussette à tenir.' },
]

export interface Brief { title: string; lead: string; points: { term: string; text: string }[] }

export function brief(p: Product, level: Level): Brief {
  const items = p.specs.flatMap((g) => g.items)
  const blob = items.map((i) => `${i.label} ${i.value}`).join(' | ')
  if (level === 'debutant') {
    return {
      title: "L'essentiel, sans jargon", lead: p.description,
      points: GLOSSARY.filter((g) => g.re.test(blob)).slice(0, 5).map((g) => ({ term: g.term, text: g.plain })),
    }
  }
  if (level === 'regulier') {
    return { title: 'Ce que ça change pour vous', lead: p.tagline, points: p.features.slice(0, 4).map((f) => ({ term: f.title, text: f.body })) }
  }
  return { title: 'La fiche pour experts', lead: 'Les valeurs clés, puis celles calculées à partir de la fiche.', points: [...items.slice(0, 5).map((i) => ({ term: i.label, text: specValue(i.value, i.unit) })), ...computed(p, items)] }
}

/** Figures the sheet does not print but that follow from it. */
function computed(p: Product, items: { label: string; value: string | number }[]) {
  const out: { term: string; text: string }[] = []
  const ring = items.find((i) => i.label === 'Plateau')?.value
  const cassette = String(items.find((i) => i.label === 'Cassette')?.value ?? '').match(/(\d+)–(\d+)/)
  const f = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
  if (p.details?.kind === 'bike' && typeof ring === 'number' && cassette) {
    const round = (Math.PI * (p.details.wheelDiameter + 2 * p.details.tyreWidth)) / 1000
    const lo = ring / +cassette[2], hi = ring / +cassette[1]
    out.push({ term: 'Développement (calculé)', text: `${f(lo * round)} m à ${f(hi * round)} m par tour de pédale` })
    out.push({ term: 'Plage de vitesses (calculée)', text: `${Math.round((+cassette[2] / +cassette[1]) * 100)} %` })
  }
  const pack = p.variants.packs?.[0]
  if (pack) out.push({ term: 'Prix par paire (calculé)', text: `${f(pack.price / pack.qty)} €` })
  return out
}

const FIRST: Record<Level, string[]> = {
  debutant: ['size', 'comfort', 'benefits', 'service'],
  regulier: [],
  expert: ['geometry', 'components', 'gears', 'specs', 'materials', 'resistance'],
}
const HIDDEN_FOR_BEGINNER = ['specs']
/** Calm mode keeps only what is needed to choose, buy and look after the product. */
const CALM_KEEP = ['personal-brief', 'sock-size-finder', 'bike-geometry', 'benefits', 'bike-service', 'second-life']

export function arrange(modules: string[], level: Level, calm: boolean): string[] {
  let list = modules.filter((m) => m !== 'hero')
  if (calm) return list.filter((m) => CALM_KEEP.includes(m))
  if (level === 'debutant') list = list.filter((m) => !HIDDEN_FOR_BEGINNER.includes(m))
  const rank = (m: string) => {
    if (m === 'personal-brief') return -1
    const i = FIRST[level].findIndex((k) => m.includes(k))
    return i === -1 ? 99 : i
  }
  return list.map((m, i) => ({ m, i })).sort((a, b) => rank(a.m) - rank(b.m) || a.i - b.i).map((x) => x.m)
}
