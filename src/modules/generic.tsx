import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Leaf, ShieldCheck, Sparkles, Wind, Wrench, Zap, Search, type LucideIcon } from 'lucide-react'
import type { FeatureKind } from '../data/types'
import { datasetMeta } from '../data'
import { money, specValue } from '../lib/format'
import { useStage } from '../state/stage'
import { Section } from './Section'
import { CheckItem, Stars } from './controls'

const KIND_ICON: Record<FeatureKind, LucideIcon> = {
  comfort: Wind, performance: Zap, durability: Wrench, protection: ShieldCheck, sustainability: Leaf, practical: Sparkles,
}

export function SampleBadge() {
  if (datasetMeta.status !== 'sample') return null
  return (
    <span title={datasetMeta.note} className="dna-data inline-flex items-center rounded-full border border-dna-line px-2.5 py-1 text-xs text-dna-muted">
      Sample data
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
    <Section id="specs" kicker={eng ? 'Full specification' : 'Details'} title="Specifications">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <SampleBadge />
        {eng && (
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Filter specifications</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dna-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter: brakes, kg, tyre…"
              className="dna-data h-11 w-full rounded-dna-sm border border-dna-line bg-dna-surface pl-9 pr-3 text-sm text-dna-ink placeholder:text-dna-muted" />
          </label>
        )}
      </div>
      <div className={`grid gap-x-10 gap-y-8 ${eng ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {groups.map((g) => (
          <div key={g.group}>
            <h3 className={`mb-2 ${eng ? 'dna-data text-sm text-dna-muted' : 'font-semibold'}`}>{g.group}</h3>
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
        {groups.length === 0 && <p className="text-dna-muted">No specification matches “{q}”.</p>}
      </div>
    </Section>
  )
}

export function Features() {
  const { c, item } = useStage()
  const p = c.product
  const kinetic = c.archetype.id === 'kinetic'
  return (
    <Section id="features" kicker="Why it works" title="Features">
      <div className={`grid gap-4 sm:grid-cols-2 ${p.features.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        {p.features.map((f, i) => {
          const Icon = KIND_ICON[f.kind]
          return (
            <motion.article key={f.title} variants={item} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
              className={`rounded-dna border border-dna-line bg-dna-surface p-6 ${kinetic ? 'border-l-4 border-l-dna-accent' : ''}`}>
              <Icon className="h-6 w-6 text-dna-accent" aria-hidden />
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-dna-muted text-pretty">{f.body}</p>
              <p className="mt-4 text-xs font-medium text-dna-muted">{f.kind[0].toUpperCase() + f.kind.slice(1)}</p>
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
    <Section id="benefits" title="What you get">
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
    <Section id="usage" kicker="Use" title="Made for">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm text-dna-muted">Use it for</h3>
          <ul className="flex flex-wrap gap-2">
            {p.usage.scenarios.map((s) => <li key={s} className="rounded-full border border-dna-line bg-dna-surface px-4 py-2">{s}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm text-dna-muted">Made for</h3>
          <ul className="flex flex-wrap gap-2">
            {p.audience.who.map((s) => <li key={s} className="rounded-full bg-dna-ink px-4 py-2 text-dna-bg">{s}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  )
}

export function Reviews() {
  const { c } = useStage()
  const r = c.product.rating!
  return (
    <Section id="reviews" kicker="Customers" title="Customer rating">
      <div className="flex flex-wrap items-end gap-6">
        <p className="dna-display text-7xl md:text-8xl">{r.average.toFixed(1)}</p>
        <div className="pb-3"><Stars value={r.average} count={r.count} /></div>
      </div>
      <p className="mt-4 max-w-lg text-sm text-dna-muted">Average rating from the dataset. Individual reviews would load here from the reviews service.</p>
    </Section>
  )
}

export function Compare() {
  const { c, sel, setSel } = useStage()
  const builds = c.product.variants.builds!
  const keys = Array.from(new Set(builds.flatMap((b) => Object.keys(b.specs))))
  const eng = c.archetype.id === 'engineered'
  return (
    <Section id="compare" kicker={eng ? 'Builds' : 'Options'} title="Compare builds" intro="Rows that differ are marked. Choose a build to update the price and the cart.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <caption className="sr-only">Build comparison</caption>
          <thead>
            <tr>
              <th scope="col" className="w-40 py-3 text-left font-normal text-dna-muted">Spec</th>
              {builds.map((b) => {
                const on = b.id === sel.buildId
                return (
                  <th key={b.id} scope="col" className="py-3 text-left">
                    <button type="button" onClick={() => setSel({ buildId: b.id })} aria-pressed={on}
                      className={`w-full rounded-dna-sm border px-4 py-3 text-left transition-colors duration-200 ${on ? 'border-dna-accent bg-dna-accent text-dna-accent-ink' : 'border-dna-line hover:border-dna-muted'}`}>
                      <span className={`block ${eng ? 'dna-data' : 'font-semibold'}`}>{b.name}</span>
                      <span className="dna-data block text-xs opacity-80">{money(b.price)} {on && '· selected'}</span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const diff = new Set(builds.map((b) => b.specs[k])).size > 1
              return (
                <tr key={k} className="border-t border-dna-line">
                  <th scope="row" className="py-3 text-left font-normal text-dna-muted">
                    {k} {diff && <><span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-dna-accent align-middle" aria-hidden /><span className="sr-only">(differs)</span></>}
                  </th>
                  {builds.map((b) => (
                    <td key={b.id} className={`dna-data px-4 py-3 ${diff ? 'text-dna-ink' : 'text-dna-muted'}`}>{b.specs[k] ?? '—'}</td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Section>
  )
}
