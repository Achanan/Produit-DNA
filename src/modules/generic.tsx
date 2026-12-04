import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import type { FeatureKind } from '../data/types'
import { datasetMeta } from '../data'
import { specValue } from '../lib/format'
import { useStage } from '../state/stage'
import { Section } from './Section'
import { CheckItem } from './controls'

const KIND_LABEL: Record<FeatureKind, string> = { comfort: 'Confort', performance: 'Performance', durability: 'Solidité', protection: 'Protection', sustainability: 'Environnement', practical: 'Pratique' }

export function SampleBadge() {
  const { c } = useStage()
  const src = c.product.source
  if (src) return <p className="text-sm text-dna-muted">Chiffres lus le {new Date(src.read).toLocaleDateString('fr-FR')} sur <a className="underline" href={src.url} target="_blank" rel="noreferrer">{src.label} (nouvel onglet)</a></p>
  if (c.product.official || datasetMeta.status !== 'sample') return null
  return (
    <span title={datasetMeta.note} className="dna-data inline-flex items-center text-sm text-dna-muted">
      Données de démonstration
    </span>
  )
}

export function Specs() {
  const { c } = useStage()
  const p = c.product
  const eng = c.archetype.id === 'engineered'
  const [q, setQ] = useState('')
  const groups = useMemo(
    () => p.specs.map((g) => ({ ...g, items: g.items.filter((i) => !q || `${g.group} ${i.label} ${i.value}`.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length),
    [p.specs, q],
  )
  return (
    <Section id="specs" title="Caractéristiques">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <SampleBadge />
        {eng && (
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Filtrer les caractéristiques</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dna-muted" strokeWidth={1.5} aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer : freins, kg, pneu…"
              className="dna-data h-11 w-full rounded-dna-sm border border-dna-line bg-dna-surface pl-9 pr-3 text-sm text-dna-ink placeholder:text-dna-muted" />
          </label>
        )}
      </div>
      <div className={`grid gap-x-10 gap-y-8 ${eng ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {groups.map((g) => (
          <div key={g.group}>
            <h3 className={`mb-2 ${eng ? 'dna-data text-sm text-dna-muted' : 'font-medium'}`}>{g.group}</h3>
            <dl className="divide-y divide-dna-line border-y border-dna-line">
              {g.items.map((i) => (
                <div key={i.label} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                  <dt className="text-dna-muted">{i.label}</dt>
                  <dd className={`text-right ${eng ? 'dna-data' : 'font-medium'}`}>{specValue(i.value, i.unit)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {groups.length === 0 && <p className="text-dna-muted">Aucun résultat pour « {q} ».</p>}
      </div>
    </Section>
  )
}

export function Features() {
  const { c, item } = useStage()
  const p = c.product
  return (
    <Section id="features" title="Points forts">
      <div className={`grid gap-4 sm:grid-cols-2 ${p.features.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {p.features.map((f, i) => {
          return (
            <motion.article key={f.title} variants={item} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
              className={`rounded-dna border border-dna-line bg-dna-surface p-6`}>
              <h3 className="text-lg font-medium">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-dna-muted text-pretty">{f.body}</p>
              <p className="mt-4 text-xs font-medium text-dna-muted">{KIND_LABEL[f.kind]}</p>
            </motion.article>
          )
        })}
      </div>
    </Section>
  )
}

export function Benefits() {
  const { c } = useStage()
  const p = c.product
  return (
    <Section id="benefits" title="Ce que vous gagnez">
      <ul className="grid gap-5 text-lg sm:grid-cols-2">
        {p.benefits.map((b) => <CheckItem key={b}>{b}</CheckItem>)}
      </ul>
    </Section>
  )
}

export function Usage() {
  const { c } = useStage()
  const p = c.product
  return (
    <Section id="usage" title="Fait pour">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm text-dna-muted">Pour quoi faire</h3>
          <ul className="flex flex-wrap gap-2">
            {p.usage.scenarios.map((s) => <li key={s} className="rounded-full border border-dna-line bg-dna-surface px-4 py-2">{s}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm text-dna-muted">Pour qui</h3>
          <ul className="flex flex-wrap gap-2">
            {p.audience.who.map((s) => <li key={s} className="rounded-full bg-dna-ink px-4 py-2 text-dna-bg">{s}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  )
}
