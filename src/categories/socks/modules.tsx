import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import type { SockDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { Swatches } from '../../modules/controls'
import { CutPhoto } from '../../modules/photos'
import { officialPhotos } from '../../lib/photos'

/** Where each zone sits on the official side photo, in % of the cropped frame. */
const ZONE_POS: Record<SockDetails['zones'][number]['id'], { x: number; y: number }> = {
  cuff: { x: 55, y: 17 }, arch: { x: 46, y: 66 }, heel: { x: 73, y: 66 }, sole: { x: 57, y: 87 }, toe: { x: 25, y: 85 },
}

const useSock = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as SockDetails }
}

export function SockComfortMap() {
  const { d, c, sel, setSel, reduced } = useSock()
  const p = c.product
  const [zone, setZone] = useState<SockDetails['zones'][number]['id']>(d.zones[0].id)
  const z = d.zones.find((x) => x.id === zone)!
  return (
    <Section id="comfort" title="Cinq zones utiles" intro="Touchez une zone pour voir son rôle.">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <div className="wall soft-sides aspect-square overflow-hidden">
            <CutPhoto src={officialPhotos(p.id, sel.colorId)[4]} alt={`Chaussette vue de côté, zone : ${z.label}`} className="exhibit h-full w-full scale-[1.4] object-cover" />
          </div>
          {d.zones.map((x) => {
            const pos = ZONE_POS[x.id]
            const on = x.id === zone
            return (
              <button key={x.id} type="button" tabIndex={-1} aria-label={x.label} onClick={() => setZone(x.id)}
                className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
                <motion.span animate={{ scale: on ? 1.25 : 1 }} className={`grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-medium ${on ? 'border-dna-surface bg-dna-accent text-dna-accent-ink' : 'border-dna-ink bg-dna-surface'}`}>
                  {d.zones.indexOf(x) + 1}
                </motion.span>
              </button>
            )
          })}
        </div>
        <div>
          <div className="grid gap-2" role="tablist" aria-label="Zones de la chaussette">
            {d.zones.map((x, i) => {
              const on = x.id === zone
              return (
                <button key={x.id} role="tab" type="button" aria-selected={on} aria-controls="zone-panel" onClick={() => setZone(x.id)}
                  className={`flex min-h-12 items-center gap-4 rounded-dna-sm px-4 text-left transition-colors duration-200 ${on ? 'bg-dna-ink text-dna-bg' : 'hover:bg-dna-surface'}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-medium ${on ? 'bg-dna-accent text-dna-accent-ink' : 'border border-dna-line'}`}>{i + 1}</span>
                  <span className="font-medium">{x.label}</span>
                </button>
              )
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={zone} id="zone-panel" role="tabpanel" className="mt-6 min-h-14 text-lg leading-snug text-pretty"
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
    <Section id="size" title="Trouvez votre taille">
      <div className="grid items-center gap-8 rounded-dna bg-dna-surface p-6 md:grid-cols-[auto_1fr] md:p-10">
        <div className="flex items-center gap-4" role="group" aria-label="Pointure">
          <button type="button" aria-label="Pointure plus petite" disabled={shoe <= min} onClick={() => setShoe(shoe - 1)}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-dna-ink disabled:opacity-30"><Minus aria-hidden /></button>
          <div className="w-28 text-center">
            <p className="text-sm text-dna-muted">Pointure</p>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={shoe} className="dna-display text-7xl" aria-live="polite"
                initial={reduced ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
                {shoe}
              </motion.p>
            </AnimatePresence>
          </div>
          <button type="button" aria-label="Pointure plus grande" disabled={shoe >= max} onClick={() => setShoe(shoe + 1)}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-dna-ink disabled:opacity-30"><Plus aria-hidden /></button>
        </div>
        <div>
          <ol className="grid grid-cols-3 gap-2" aria-label="Tailles de chaussettes">
            {d.sizeChart.map((r) => {
              const on = r.size === match?.size
              const v = sizes.find((s) => s.id === r.size)
              return (
                <li key={r.size} className={`rounded-dna-sm border-2 px-2 py-3 text-center transition-colors duration-300 ${on ? 'border-dna-accent bg-dna-accent text-dna-accent-ink' : 'border-dna-line'}`} aria-current={on ? 'true' : undefined}>
                  <span className="block font-medium">{v?.label ?? r.size}</span>
                  {v?.inStock === false && <span className="block text-xs opacity-80">épuisé</span>}
                </li>
              )
            })}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {out ? (
              <p className="text-dna-muted" role="status">Cette taille est épuisée.</p>
            ) : chosen ? (
              <p className="font-medium" role="status">La taille {variant?.label} est choisie.</p>
            ) : (
              <button type="button" onClick={() => match && setSel({ sizeId: match.size })}
                className="min-h-12 rounded-dna-sm bg-dna-ink px-6 font-medium text-dna-bg">Choisir la taille {variant?.label}</button>
            )}
          </div>
        </div>
      </div>
    </Section>
  )
}

export function SockMaterials() {
  const { d } = useSock()
  const tones = ['var(--dna-accent)', 'color-mix(in oklab, var(--dna-ink) 85%, var(--dna-bg))', 'color-mix(in oklab, var(--dna-ink) 55%, var(--dna-bg))', 'color-mix(in oklab, var(--dna-ink) 25%, var(--dna-bg))']
  return (
    <Section id="materials" title="De quoi elle est faite">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="flex h-8 overflow-hidden rounded-dna-sm" role="img" aria-label={d.composition.map((m) => `${m.material} ${m.percent}%`).join(', ')}>
            {d.composition.map((m, i) => (
              <span key={m.material} style={{ background: tones[i % tones.length], width: `${m.percent}%` }} />
            ))}
          </div>
          <ul className="mt-5 grid gap-3">
            {d.composition.map((m, i) => (
              <li key={m.material} className="flex items-center justify-between border-b border-dna-line pb-3">
                <span className="flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: tones[i % tones.length] }} aria-hidden />{m.material}</span>
                <span className="font-medium">{m.percent} %</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid content-start gap-4">
          {d.care.map((care) => <li key={care} className="border-t border-dna-line pt-4">{care}</li>)}
        </ul>
      </div>
    </Section>
  )
}
