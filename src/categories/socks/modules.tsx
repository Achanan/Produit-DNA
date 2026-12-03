import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Droplets, WashingMachine, Wind } from 'lucide-react'
import type { SockDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { Swatches } from '../../modules/controls'
import { SockArt, SOCK_ZONE_POS } from './SockArt'

const useSock = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as SockDetails }
}

export function SockComfortMap() {
  const { d, c, sel, setSel, reduced } = useSock()
  const p = c.product
  const [zone, setZone] = useState<SockDetails['zones'][number]['id']>(d.zones[0].id)
  const color = p.variants.colors?.find((x) => x.id === sel.colorId) ?? p.variants.colors?.[0]
  const z = d.zones.find((x) => x.id === zone)!
  return (
    <Section id="comfort" kicker="Comfort map" title="Five comfort zones" intro="Tap a zone to see what it does. Change colour to see your pair.">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <SockArt color={color?.hex ?? '#fff'} color2={color?.hex2 ?? '#000'} zone={zone} reduced={reduced} title={`Sock with ${z.label} highlighted`} className="h-auto w-full" />
          {d.zones.map((x) => {
            const pos = SOCK_ZONE_POS[x.id]
            const on = x.id === zone
            return (
              <button key={x.id} type="button" tabIndex={-1} aria-label={x.label} onClick={() => setZone(x.id)}
                className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${(pos.x / 420) * 100}%`, top: `${(pos.y / 420) * 100}%` }}>
                <motion.span animate={{ scale: on ? 1.25 : 1 }} className={`grid h-7 w-7 place-items-center rounded-full border-2 border-dna-ink text-xs font-semibold ${on ? 'bg-dna-ink text-dna-bg' : 'bg-dna-surface'}`}>
                  {d.zones.indexOf(x) + 1}
                </motion.span>
              </button>
            )
          })}
        </div>
        <div>
          <div className="grid gap-2" role="tablist" aria-label="Sock zones">
            {d.zones.map((x, i) => {
              const on = x.id === zone
              return (
                <button key={x.id} role="tab" type="button" aria-selected={on} aria-controls="zone-panel" onClick={() => setZone(x.id)}
                  className={`flex min-h-12 items-center gap-4 rounded-dna-sm px-4 text-left transition-colors duration-200 ${on ? 'bg-dna-ink text-dna-bg' : 'hover:bg-dna-surface'}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${on ? 'bg-dna-accent text-dna-accent-ink' : 'border border-dna-line'}`}>{i + 1}</span>
                  <span className="font-semibold">{x.label}</span>
                </button>
              )
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={zone} id="zone-panel" role="tabpanel" className="mt-6 min-h-14 text-xl leading-snug text-pretty"
              initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
              {z.body}
            </motion.p>
          </AnimatePresence>
          {p.variants.colors && (
            <div className="mt-8"><Swatches name={`${p.id}-map`} size="lg" colors={p.variants.colors} value={sel.colorId} onChange={(id) => setSel({ colorId: id })} /></div>
          )}
        </div>
      </div>
    </Section>
  )
}

export function SockSizeFinder() {
  const { d, c, sel, setSel, reduced } = useSock()
  const sizes = c.product.variants.sizes ?? []
  const min = d.sizeChart[0].shoeEuMin
  const max = d.sizeChart[d.sizeChart.length - 1].shoeEuMax
  const [shoe, setShoe] = useState(41)
  const match = d.sizeChart.find((r) => shoe >= r.shoeEuMin && shoe <= r.shoeEuMax)
  const variant = sizes.find((s) => s.id === match?.size)
  const out = variant?.inStock === false
  const chosen = sel.sizeId === match?.size
  return (
    <Section id="size" kicker="Size finder" title="Find your sock size from your shoe size">
      <div className="grid items-center gap-8 rounded-dna bg-dna-surface p-6 md:grid-cols-[auto_1fr] md:p-10">
        <div className="flex items-center gap-4" role="group" aria-label="Shoe size, EU">
          <button type="button" aria-label="Smaller shoe size" disabled={shoe <= min} onClick={() => setShoe(shoe - 1)}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-dna-ink disabled:opacity-30"><Minus aria-hidden /></button>
          <div className="w-28 text-center">
            <p className="text-sm text-dna-muted">EU shoe</p>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={shoe} className="dna-display text-7xl" aria-live="polite"
                initial={reduced ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 26 }}>
                {shoe}
              </motion.p>
            </AnimatePresence>
          </div>
          <button type="button" aria-label="Larger shoe size" disabled={shoe >= max} onClick={() => setShoe(shoe + 1)}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-dna-ink disabled:opacity-30"><Plus aria-hidden /></button>
        </div>
        <div>
          <ol className="grid grid-cols-4 gap-2" aria-label="Sock sizes">
            {d.sizeChart.map((r) => {
              const on = r.size === match?.size
              const v = sizes.find((s) => s.id === r.size)
              return (
                <li key={r.size} className={`rounded-dna-sm border-2 px-2 py-3 text-center transition-colors duration-300 ${on ? 'border-dna-accent bg-dna-accent text-dna-accent-ink' : 'border-dna-line'}`} aria-current={on ? 'true' : undefined}>
                  <span className="block font-semibold">{v?.label ?? r.size}</span>
                  {v?.inStock === false && <span className="block text-xs opacity-80">sold out</span>}
                </li>
              )
            })}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {out ? (
              <p className="text-dna-muted" role="status">That size is sold out right now.</p>
            ) : chosen ? (
              <p className="font-semibold" role="status">Size {variant?.label} is in your selection.</p>
            ) : (
              <button type="button" onClick={() => match && setSel({ sizeId: match.size })}
                className="min-h-12 rounded-dna-sm bg-dna-ink px-6 font-semibold text-dna-bg">Use size {variant?.label}</button>
            )}
          </div>
        </div>
      </div>
    </Section>
  )
}

export function SockMaterials() {
  const { d, reduced } = useSock()
  const tones = ['var(--dna-accent)', 'var(--dna-ink)', 'var(--dna-muted)', 'var(--dna-line)']
  return (
    <Section id="materials" kicker="Materials & care" title="What it’s made of">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="flex h-14 overflow-hidden rounded-dna" role="img" aria-label={d.composition.map((m) => `${m.material} ${m.percent}%`).join(', ')}>
            {d.composition.map((m, i) => (
              <motion.span key={m.material} style={{ background: tones[i % tones.length] }} initial={{ width: 0 }} whileInView={{ width: `${m.percent}%` }} viewport={{ once: true }}
                transition={reduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 }} />
            ))}
          </div>
          <ul className="mt-5 grid gap-3">
            {d.composition.map((m, i) => (
              <li key={m.material} className="flex items-center justify-between border-b border-dna-line pb-3">
                <span className="flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: tones[i % tones.length] }} aria-hidden />{m.material}</span>
                <span className="font-semibold">{m.percent}%</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid content-start gap-4">
          {d.care.map((care, i) => {
            const Icon = [WashingMachine, Wind, Droplets][i % 3]
            return (
              <li key={care} className="flex items-center gap-4 rounded-dna bg-dna-surface p-4">
                <Icon className="h-6 w-6 text-dna-accent" aria-hidden />{care}
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}
