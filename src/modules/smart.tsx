import { useMemo, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import type { Level, SockDetails } from '../data/types'
import { officialOf } from '../data'
import { LEVELS, brief, rankReviews, readNeed, sizeFor, summarize, topicLabel } from '../engine/personalize'
import { radio } from '../lib/arrows'
import { heightNotCovered } from '../lib/sizing'
import { money } from '../lib/format'
import { ask, setAi, useAi } from '../state/ai'
import { usePrefs } from '../state/prefs'
import { useStage } from '../state/stage'
import { Section } from './Section'
import { Stars } from './controls'

const DEMO = 'text-sm text-dna-muted'
const chip = (on: boolean) => `min-h-11 rounded-dna-sm border px-4 text-sm ${on ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line bg-dna-surface hover:border-dna-ink'}`

/** Level 4: content rewritten for the reader, plus a free-text need that drives size, level, accessories and reviews. */
export function PersonalBrief() {
  const { c, sel, setSel } = useStage()
  const { prefs, set } = usePrefs()
  const p = c.product
  const [draft, setDraft] = useState(prefs.need)
  const ai = useAi(p.id, prefs.level, prefs.need)
  const b = ai.answer ?? brief(p, prefs.level)
  const need = readNeed(prefs.need, p)
  // A height we can read follows the official table, even when Claude proposes a size.
  const bikeHeight = p.details?.kind === 'bike' ? need.heightCm : undefined
  const size = bikeHeight ? sizeFor(need, p) : ai.answer?.sizeId || sizeFor(need, p)
  const askAi = async (level: Level, text: string) => {
    const a = await ask(p.id, level, text)
    if (a && a.level !== level) set({ level: a.level })
  }
  const found = [
    need.heightCm && `taille ${need.heightCm} cm`, need.shoe && `pointure ${need.shoe}`,
    ...need.scenarios, ...need.topics.map(topicLabel),
  ].filter(Boolean)
  const example = p.details?.kind === 'bike' ? 'Je débute, je mesure 1m78, je veux voyager avec des sacoches' : p.details?.kind === 'socks' ? 'Je débute le tennis, je chausse du 41, je cherche du confort' : 'Je débute et je cherche du confort'
  return (
    <Section id="brief" title={b.title}>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Votre niveau">
            {LEVELS.map((l) => (
              <button key={l.id} {...radio(LEVELS.map((x) => x.id), prefs.level, l.id)} onClick={() => { set({ level: l.id }); void askAi(l.id, prefs.need) }} className={chip(prefs.level === l.id)}>{l.label}</button>
            ))}
          </div>
          {ai.ready && (
            <div className="mt-5">
              <label className="ai-switch"><input type="checkbox" checked={ai.on} onChange={(e) => setAi(e.target.checked)} /><span className="font-medium">Utiliser l'IA Claude</span></label>
              <p className="text-sm text-dna-muted">Votre phrase est alors envoyée à Anthropic. N'écrivez rien de personnel.</p>
            </div>
          )}
          <form className="mt-6" onSubmit={(e) => {
            e.preventDefault()
            const n = readNeed(draft, p)
            set({ need: draft, ...(n.level ? { level: n.level } : {}) })
            void askAi(n.level ?? prefs.level, draft)
          }}>
            <label htmlFor="need" className="text-sm text-dna-muted">Décrivez votre projet en une phrase</label>
            <textarea id="need" rows={3} maxLength={300} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={example}
              className="mt-2 w-full rounded-dna-sm border border-dna-line bg-dna-surface p-3 text-dna-ink placeholder:text-dna-muted" />
            <button type="submit" className="mt-2 min-h-12 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink">Adapter la page
            </button>
          </form>
          <div role="status" className="mt-4 text-sm">
            {ai.busy && <p>Claude réécrit la page…</p>}
            {ai.failed && <p>L'IA ne répond pas. La page utilise son moteur local.</p>}
            {ai.answer ? ai.answer.understood.length > 0 && <p>Compris : {ai.answer.understood.join(', ')}.</p> : prefs.need && !ai.busy && (found.length ? <p>Compris : {found.join(', ')}.</p> : <p>Je n'ai rien reconnu. Essayez avec votre taille, votre niveau ou votre sport.</p>)}
            {bikeHeight && !size && p.details?.kind === 'bike' && <p className="mt-2">{heightNotCovered(p.details.geometry, bikeHeight)}</p>}
            {size && (sel.sizeId === size
              ? <p className="mt-2 font-medium">Taille {size} sélectionnée.</p>
              : <button type="button" onClick={() => setSel({ sizeId: size })} className={`mt-2 ${chip(false)}`}>Choisir la taille {size}</button>)}
          </div>
        </div>
        <div className="lg:col-span-7" aria-live="polite" aria-busy={ai.busy}>
          <p className="mb-3 text-sm text-dna-muted">{ai.answer ? 'Écrit par Claude à partir de la fiche. Vérifiez les points importants.' : 'Écrit par le moteur local, sans internet.'}</p>
          <p className="text-lg leading-relaxed text-pretty">{b.lead}</p>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-dna border border-dna-line bg-dna-line sm:grid-cols-2">
            {b.points.map((x) => (
              <div key={x.term} className="bg-dna-surface p-4"><dt className="font-medium">{x.term}</dt><dd className="mt-1 text-dna-muted">{x.text}</dd></div>
            ))}
          </dl>
          {ai.answer?.caution && <p className="mt-4 border-l-4 border-dna-accent pl-4"><b>À savoir : </b>{ai.answer.caution}</p>}
        </div>
      </div>
    </Section>
  )
}

export function SmartReviews() {
  const { c } = useStage()
  const { prefs } = usePrefs()
  const p = c.product
  const list = useMemo(() => p.reviews ?? [], [p])
  const needTopics = useMemo(() => readNeed(prefs.need, p).topics, [prefs.need, p])
  const [extra, setExtra] = useState<string[]>([])
  const topics = [...new Set([...needTopics, ...extra])]
  const ai = useAi(p.id, prefs.level, prefs.need)
  const local = rankReviews(list, prefs.level, topics)
  // Claude's order, until the visitor picks topics by hand.
  const byAi = !extra.length && ai.answer?.reviews.length ? ai.answer.reviews : null
  const ranked = byAi
    ? [...byAi.flatMap((a) => { const r = local.find((x) => x.author === a.author); return r ? [{ ...r, why: [a.why] }] : [] }), ...local.filter((r) => !byAi.some((a) => a.author === r.author))]
    : local
  const [open, setOpen] = useState(false)
  const s = summarize(list)
  const all = [...new Set(ranked.flatMap((r) => r.topics))]
  const line = (x: [string, number][]) => x.map(([t, n]) => `${topicLabel(t).toLowerCase()} (${n})`).join(', ') || 'rien de marquant'
  return (
    <Section id="reviews" title="Les avis utiles pour vous d'abord">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        {p.rating && <Stars value={p.rating.average} count={p.rating.count} />}
        <span className={DEMO}>Textes de démonstration</span>
        {byAi && <span className={DEMO}>Triés par Claude</span>}
      </div>
      <p>On aime : {line(s.likes)}. À savoir : {line(s.warns)}.</p>
      <div className="my-5 flex flex-wrap gap-2" role="group" aria-label="Sujets importants pour vous">
        {all.map((t) => (
          <button key={t} type="button" aria-pressed={topics.includes(t)} disabled={needTopics.includes(t)} onClick={() => setExtra((e) => (e.includes(t) ? e.filter((x) => x !== t) : [...e, t]))} className={chip(topics.includes(t))}>{topicLabel(t)}</button>
        ))}
      </div>
      <ol className="review-list divide-y divide-dna-line border-y border-dna-line">
        {(open ? ranked : ranked.slice(0, 5)).map((r, i) => (
          <li key={r.author} className="grid gap-x-8 py-5 md:grid-cols-[14rem_1fr]">
            <p className="flex justify-between gap-3 md:row-span-2 md:flex-col md:justify-start md:gap-0"><span className="font-medium">{r.author}, {LEVELS.find((l) => l.id === r.level)!.label.toLowerCase()}</span><span className="tabular-nums text-dna-muted">{r.rating}/5</span></p>
            <p className={i === 0 ? 'text-xl leading-snug text-pretty' : ''}>{r.text}</p>
            {r.why.length > 0 && <p className="mt-2 text-sm text-dna-muted first-letter:uppercase">{r.why.join(', ')}</p>}
          </li>
        ))}
      </ol>
      {ranked.length > 5 && <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`mt-5 ${chip(false)}`}>{open ? 'Voir moins' : `Voir les ${ranked.length} avis`}</button>}
    </Section>
  )
}

export function Accessories() {
  const { c } = useStage()
  const { prefs } = usePrefs()
  const p = c.product
  const fromNeed = readNeed(prefs.need, p).scenarios[0]
  const [picked, setPicked] = useState<string | null>(null)
  const when = picked ?? fromNeed ?? p.usage.scenarios[0]
  return (
    <Section id="accessories" title="Les accessoires utiles" intro="Choisissez votre usage : la liste change.">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Votre usage">
        {p.usage.scenarios.map((s) => <button key={s} {...radio(p.usage.scenarios, when, s)} onClick={() => setPicked(s)} className={chip(s === when)}>{s}</button>)}
      </div>
      <ul className="acc-list mt-6 divide-y divide-dna-line border-y border-dna-line" aria-live="polite">
        {p.accessories!.filter((a) => a.when.includes(when)).map((a) => (
          <li key={a.name} className="grid items-baseline gap-x-8 gap-y-1 py-4 md:grid-cols-[16rem_1fr_auto]">
            <p className="font-medium">{a.name}</p>
            <p className="text-dna-muted">{a.why}</p>
            {a.ref && <p className="object-label"><b>N° {a.ref}</b></p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

const STATES = [
  { id: 'ok', label: 'En bon état', socks: ['Garder', "Lavez à 40 °C maximum, sans repassage."], other: ['Garder et entretenir', 'Un entretien régulier évite la panne.'] },
  { id: 'worn', label: 'Un peu usé', socks: ['Repriser', 'Un petit trou se répare avec une aiguille et du fil.'], other: ['Réparer', "Faites vérifier les pièces d'usure en atelier et remplacez seulement ce qui est usé."] },
  { id: 'unused', label: "Je ne m'en sers plus", socks: ['Donner', 'Propres et en bon état, elles serviront à quelqu’un.'], other: ['Seconde vie', 'Faites contrôler le produit, puis revendez-le ou donnez-le.'] },
  { id: 'broken', label: 'Trop abîmé', socks: ['Recycler', 'Déposez-les dans un point de collecte textile.'], other: ['Recycler', 'Demandez si des pièces peuvent servir, puis déposez le reste en collecte.'] },
] as const

export function SecondLife() {
  const { c, sel } = useStage()
  const p = c.product
  const o = officialOf(p.id)
  const parts = o?.spareParts[sel.colorId ?? '']
  const [st, setSt] = useState<string>('ok')
  const [title, text] = STATES.find((s) => s.id === st)![p.details?.kind === 'socks' ? 'socks' : 'other']
  const guarantee = o?.guarantee.split('\n').pop()
  return (
    <Section id="second-life" title="Seconde vie" intro="Dites dans quel état est votre produit. Nous vous proposons la suite.">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-dna border border-dna-line bg-dna-surface p-6">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="État du produit">
            {STATES.map((s) => <button key={s.id} {...radio(STATES.map((x) => x.id as string), st, s.id)} onClick={() => setSt(s.id)} className={chip(st === s.id)}>{s.label}</button>)}
          </div>
          <div className="mt-6" aria-live="polite"><p className="dna-display text-3xl">{title}</p><p className="mt-3">{text}</p></div>
        </div>
        {o && (
          <div className="grid content-start gap-4">
          <dl className="grid gap-4">
            <div><dt className="text-sm text-dna-muted">Garantie</dt><dd>{/^\d+$/.test(guarantee!) ? `${guarantee} an${+guarantee! > 1 ? 's' : ''}` : guarantee}</dd></div>
            <div><dt className="text-sm text-dna-muted">Entretien</dt><dd className="whitespace-pre-line">{o.maintenance}</dd></div>
            {o.co2 !== null && <div><dt className="text-sm text-dna-muted">Impact climat indiqué sur la fiche</dt><dd>{o.co2.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} kg CO₂e</dd></div>}
          </dl>
            <div className="flex flex-wrap gap-3">
              {parts ? <a className="flex min-h-11 items-center underline" href={parts} target="_blank" rel="noreferrer">Pièces détachées (nouvel onglet)</a>
                : <p className="flex min-h-11 items-center text-dna-muted">Pas de lien vers les pièces détachées pour ce coloris.</p>}
              {o.manual && <a className="flex min-h-11 items-center underline" href={o.manual} target="_blank" rel="noreferrer">Notice (nouvel onglet)</a>}
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

const JOBS = [
  { id: 'fit', label: 'Réglage à ma taille' }, { id: 'check', label: 'Révision' }, { id: 'tubeless', label: 'Passage en tubeless' },
]
const SLOTS = ['Samedi 10 h', 'Samedi 14 h', 'Mardi 18 h']

/** Level 1: real stock per size, plus a demo workshop booking. */
export function BikeService() {
  const { c, sel } = useStage()
  const p = c.product
  const o = officialOf(p.id)!
  const [job, setJob] = useState('fit')
  const [slot, setSlot] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const max = (s: Record<string, { stores: number }>) => Math.max(1, ...Object.values(s).map((v) => v.stores))
  const stock = o.stock[sel.colorId ?? ''] ?? Object.values(o.stock)[0]
  return (
    <Section id="service" title="Magasins et atelier">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <table className="dna-data w-full text-sm">
            <caption className="mb-3 text-left text-dna-muted">Stock par taille, fiche officielle du {new Date(o.updated).toLocaleDateString('fr-FR')}</caption>
            <thead><tr className="text-left text-dna-muted"><th scope="col" className="py-2">Taille</th><th scope="col">En ligne</th><th scope="col">En magasin</th></tr></thead>
            <tbody>
              {Object.entries(stock).map(([s, v]) => (
                <tr key={s} className={`border-t border-dna-line ${sel.sizeId === s ? 'text-dna-accent' : ''}`}>
                  <th scope="row" className="py-3 text-left">{s}{sel.sizeId === s && <span className="sr-only"> (votre taille)</span>}</th>
                  <td>{v.online ? 'Oui' : 'Non'}</td>
                  <td><span className="grid grid-cols-[6.5rem_1fr] items-center gap-3"><span>{v.stores} magasin{v.stores > 1 ? 's' : ''}</span><span className="h-1.5 rounded-full bg-dna-line" aria-hidden><span className="block h-full rounded-full bg-dna-accent" style={{ width: `${(v.stores / max(stock)) * 100}%` }} /></span></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-dna border border-dna-line bg-dna-surface p-6">
          <p className="flex flex-wrap items-center gap-3"><span className="font-medium">Atelier</span><span className={DEMO}>Créneaux de démonstration</span></p>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Service d'atelier">
            {JOBS.map((j) => <button key={j.id} {...radio(JOBS.map((x) => x.id), job, j.id)} onClick={() => { setJob(j.id); setDone(false) }} className={chip(job === j.id)}>{j.label}</button>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Créneau">
            {SLOTS.map((s) => <button key={s} {...radio(SLOTS, slot, s)} onClick={() => { setSlot(s); setDone(false) }} className={chip(slot === s)}>{s}</button>)}
          </div>
          <button type="button" disabled={!slot} onClick={() => setDone(true)} className="mt-5 min-h-12 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink disabled:opacity-50">Réserver (simulation)</button>
          <p role="status" className="mt-3">{done && <><Check className="mr-2 inline h-4 w-4" strokeWidth={1.5} aria-hidden />{JOBS.find((j) => j.id === job)!.label}, {slot}. Aucune vraie réservation n'est envoyée.</>}</p>
        </div>
      </div>
    </Section>
  )
}

/** Level 1: resistance and choice of lots for the everyday product. */
export function SockResistance() {
  const { c, sel, setSel } = useStage()
  const p = c.product
  const o = officialOf(p.id)
  const d = p.details as SockDetails
  const packs = p.variants.packs!
  const [sessions, setSessions] = useState(3)
  const pack = packs.find((x) => x.qty >= sessions) ?? packs[packs.length - 1]
  return (
    <Section id="resistance" title="Faites pour durer">
      <div className="grid gap-8 md:grid-cols-2">
        <dl className="grid content-start gap-4">
          {o?.benefits.map((b) => <div key={b.label} className="border-t border-dna-line pt-4"><dt className="font-medium first-letter:uppercase">{b.label}</dt><dd className="mt-1 text-dna-muted">{b.value}</dd></div>)}
          <div className="border-t border-dna-line pt-4"><dt className="font-medium">Testées en laboratoire</dt><dd className="mt-1 text-dna-muted">{o?.labTests}</dd></div>
        </dl>
        <div className="self-start rounded-dna bg-dna-surface p-6">
          <label htmlFor="sessions" className="font-medium">Combien de séances entre deux lavages ?</label>
          <p className="dna-display mt-3 text-6xl">{sessions}</p>
          <input id="sessions" type="range" min={1} max={9} value={sessions} onChange={(e) => setSessions(+e.target.value)} className="mt-3 w-full accent-[var(--dna-accent)]" />
          <p className="mt-4" aria-live="polite">Il vous faut {sessions} paire{sessions > 1 ? 's' : ''}, soit {pack.qty / packs[0].qty} lot{pack.qty > packs[0].qty ? 's' : ''} de {packs[0].qty} : {money(pack.price)}.</p>
          {sel.packId === pack.id ? <p className="mt-3 font-medium">Ce choix est sélectionné.</p>
            : <button type="button" onClick={() => setSel({ packId: pack.id })} className="mt-3 min-h-12 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink">Choisir {pack.qty} paires</button>}
          <p className="mt-4 text-sm text-dna-muted">{d.composition[0]?.percent} % {d.composition[0]?.material.toLowerCase()}</p>
        </div>
      </div>
    </Section>
  )
}

/** Link with the national theme: each product is an exhibit of the 2006–2046 museum. */
export function MuseumLabel() {
  const m = useStage().c.product.museum
  if (!m) return null
  return (
    <aside aria-label="Cartel du musée" className="mt-8 border-y border-dna-line bg-dna-surface">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-8 md:grid-cols-[18rem_1fr] md:px-10">
        <p className="text-sm text-dna-muted"><span className="block">Musée des réussites 2006–2046</span><span className="block">{m.room}</span></p>
        <div>
          <h2 className="dna-display text-3xl">{m.title}</h2>
          <p className="mt-3 max-w-2xl">{m.story}</p>
          <p className="mt-2 max-w-2xl font-medium">{m.lesson}</p>
          <p className="mt-2 text-sm text-dna-muted">Souvenir de 2046 : récit imaginé.</p>
        </div>
      </div>
    </aside>
  )
}

/** The sheet shouts its headings; same words, sentence case, acronyms kept. */
const KEEP = /^(GRVL|AF|SRAM|APEX|1x12)$/i
function sentence(s: string) {
  if (s !== s.toUpperCase() && !/[A-ZÀ-Ý]{4,}/.test(s)) return s
  const out = s.split(' ').map((w) => (KEEP.test(w) ? w : /^(HUTCHINSON|TOUAREG)$/.test(w) ? w[0] + w.slice(1).toLowerCase() : w.toLowerCase())).join(' ')
  return out.charAt(0).toUpperCase() + out.slice(1)
}

/** The organizers' own words, unchanged, folded so the page stays easy to scan. */
export function OfficialSheet() {
  const o = officialOf(useStage().c.product.id)!
  return (
    <Section id="official" title="La fiche officielle" intro={o.catchline}>
      <p className="max-w-2xl"><strong>Conçu pour : </strong>{o.designedFor}</p>
      {o.sports.length > 0 && <p className="mt-3 max-w-2xl text-dna-muted first-letter:uppercase">{o.sports.join(', ')}</p>}
      <div className="mt-6 grid items-start gap-x-10 md:grid-cols-2">
        {[...o.texts, { title: 'Tests', body: o.labTests }].map((x) => (
          <details key={x.title} className="border-t border-dna-line">
            <summary className="min-h-12 cursor-pointer py-3 font-medium">{sentence(x.title)}<Plus className="h-4 w-4 shrink-0 text-dna-muted" strokeWidth={1.5} aria-hidden /></summary>
            <p className="max-w-3xl whitespace-pre-line pb-5 text-dna-muted">{x.body}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
