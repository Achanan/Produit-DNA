import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { compositions } from '../data/compositions'
import { themeToVars } from '../engine/theme'
import { Fingerprint } from '../modules/Fingerprint'
import { money } from '../lib/format'

const NEEDS = [
  { id: 'all', label: 'All' },
  { id: 'effortless', label: 'Everyday' },
  { id: 'engineered', label: 'Technical' },
  { id: 'kinetic', label: 'Performance' },
  { id: 'expedition', label: 'Outdoors' },
] as const

export function Discovery({ onOpen, current }: { onOpen: (id: string) => void; current: string }) {
  const [need, setNeed] = useState<(typeof NEEDS)[number]['id']>('all')
  const reduced = useReducedMotion()
  const list = useMemo(() => compositions.filter((c) => need === 'all' || c.archetype.id === need), [need])
  return (
    <section id="discover" aria-labelledby="discover-title" className="relative scroll-mt-16 overflow-hidden bg-shell text-shell-ink">
      <div aria-hidden className="dots pointer-events-none absolute left-1/2 top-10 h-64 w-[36rem] -translate-x-1/2 opacity-50" />
      <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <div className="text-center">
          <h2 id="discover-title" className="shell-title text-4xl md:text-6xl">
            <span className="block">Discover</span>
            <span className="block text-shell-muted">by need</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-shell-muted text-pretty">Each card already speaks in its product’s identity. The stripe code is its DNA fingerprint.</p>
          <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:justify-center md:px-0" role="group" aria-label="Filter by need">
            {NEEDS.map((n) => (
              <button key={n.id} type="button" aria-pressed={need === n.id} onClick={() => setNeed(n.id)}
                className={`min-h-11 shrink-0 rounded-full px-5 text-sm font-medium ${need === n.id ? 'btn-glow' : 'btn-glass text-shell-muted'}`}>
                {n.label}
              </button>
            ))}
          </div>
        </div>
        <motion.ul layout={!reduced} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c, k) => (
            <motion.li key={c.product.id} layout={!reduced} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: reduced ? 0 : k * 0.05 }}>
              <button type="button" onClick={() => onOpen(c.product.id)} aria-current={c.product.id === current ? 'true' : undefined}
                className="dna-stage group flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-white/10 text-left shadow-[0_20px_40px_-24px_rgba(0,0,0,.8)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(31,160,255,.55),0_0_36px_-6px_rgba(31,160,255,.55)]"
                style={themeToVars(c.theme) as React.CSSProperties}>
                <div className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <p className="text-xs text-dna-muted">{c.product.brand} · {c.product.sport}</p>
                    <h3 className="dna-display mt-2 text-3xl">{c.product.name}</h3>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-dna-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </div>
                <div className="mt-auto px-5 pb-5">
                  <div className="h-8 text-dna-ink"><Fingerprint dna={c.dna} className="h-full w-full" /></div>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="dna-data">{money(c.product.price.amount)}</span>
                    <span className="rounded-full bg-dna-accent px-3 py-1 text-xs font-semibold text-dna-accent-ink">{c.archetype.label}{c.profile ? '' : ' · by DNA'}</span>
                  </div>
                </div>
              </button>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
