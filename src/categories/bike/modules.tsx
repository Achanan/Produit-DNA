import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Ruler, Layers } from 'lucide-react'
import type { BikeComponent, BikeDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { specValue } from '../../lib/format'
import { BikeArt, VIEWBOX, anchorFor } from './BikeArt'
import { frameModel, recommendSize } from './geometry'

const useBike = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as BikeDetails }
}

const ROWS: { key: keyof BikeDetails['geometry'][number]; label: string; unit: string }[] = [
  { key: 'stack', label: 'Stack', unit: 'mm' },
  { key: 'reach', label: 'Reach', unit: 'mm' },
  { key: 'seatTube', label: 'Seat tube', unit: 'mm' },
  { key: 'headTubeLength', label: 'Head tube', unit: 'mm' },
  { key: 'headTubeAngle', label: 'Head angle', unit: '°' },
  { key: 'seatTubeAngle', label: 'Seat angle', unit: '°' },
  { key: 'chainstay', label: 'Chainstay', unit: 'mm' },
  { key: 'wheelbase', label: 'Wheelbase', unit: 'mm' },
  { key: 'bbDrop', label: 'BB drop', unit: 'mm' },
]

export function BikeGeometry() {
  const { d, sel, setSel, reduced } = useBike()
  const [height, setHeight] = useState(176)
  const [ghostOn, setGhostOn] = useState(false)
  const rec = recommendSize(d.geometry, height)
  const current = d.geometry.find((g) => g.size === sel.sizeId) ?? rec
  const idx = d.geometry.indexOf(current)
  const ghostRow = ghostOn ? d.geometry[idx === d.geometry.length - 1 ? idx - 1 : idx + 1] : undefined

  return (
    <Section id="geometry" kicker="Frame geometry" title="Find your fit" intro="Drawn live from the geometry table. Change size and the frame redraws to its real proportions.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <div className="blueprint-grid rounded-dna border border-dna-line bg-dna-surface p-2 md:p-4">
            <BikeArt geo={current} ghost={ghostRow} wheelDiameter={d.wheelDiameter} tyreWidth={d.tyreWidth} dims reduced={reduced}
              title={`Frame geometry, size ${current.size}: stack ${current.stack} mm, reach ${current.reach} mm`} className="h-auto w-full" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex rounded-dna-sm border border-dna-line p-1" role="radiogroup" aria-label="Frame size">
              {d.geometry.map((g) => {
                const on = g.size === current.size
                return (
                  <button key={g.size} type="button" role="radio" aria-checked={on} onClick={() => setSel({ sizeId: g.size })}
                    className={`dna-data relative min-h-11 min-w-12 px-3 text-sm ${on ? 'text-dna-accent-ink' : 'text-dna-muted hover:text-dna-ink'}`}>
                    {on && <motion.span layoutId="geo-size" className="absolute inset-0 rounded-[min(var(--dna-radius),6px)] bg-dna-accent" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    <span className="relative">{g.size}</span>
                  </button>
                )
              })}
            </div>
            <button type="button" aria-pressed={ghostOn} onClick={() => setGhostOn((v) => !v)}
              className={`dna-data inline-flex min-h-11 items-center gap-2 rounded-dna-sm border px-3 text-sm ${ghostOn ? 'border-dna-accent text-dna-accent' : 'border-dna-line text-dna-muted hover:text-dna-ink'}`}>
              <Layers className="h-4 w-4" aria-hidden /> {ghostRow ? `Comparing with ${ghostRow.size}` : 'Compare with next size'}
            </button>
          </div>
        </div>
        <div className="lg:col-span-4">
          <div className="rounded-dna border border-dna-line bg-dna-surface p-5">
            <label htmlFor="rider-height" className="dna-data flex items-center gap-2 text-xs text-dna-muted">
              <Ruler className="h-4 w-4" aria-hidden /> Your height
            </label>
            <p className="dna-data mt-2 text-4xl">{height}<span className="ml-1 text-base text-dna-muted">cm</span></p>
            <input id="rider-height" type="range" min={150} max={200} value={height} onChange={(e) => setHeight(+e.target.value)}
              className="mt-4 w-full accent-[var(--dna-accent)]" aria-valuetext={`${height} centimetres`} />
            <p className="mt-4 text-sm text-dna-muted" aria-live="polite">
              Recommended: <strong className="dna-data text-dna-ink">{rec.size}</strong> ({rec.riderMin}–{rec.riderMax} cm)
            </p>
            {rec.size !== sel.sizeId && (
              <button type="button" onClick={() => setSel({ sizeId: rec.size })}
                className="dna-data mt-4 min-h-11 w-full rounded-dna-sm bg-dna-accent px-4 text-sm text-dna-accent-ink">
                Select size {rec.size}
              </button>
            )}
            {rec.size === sel.sizeId && <p className="dna-data mt-4 flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-dna-accent" aria-hidden />Size {rec.size} selected</p>}
          </div>
          <table className="dna-data mt-6 w-full text-sm">
            <caption className="sr-only">Geometry for size {current.size}</caption>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.key} className="border-b border-dna-line">
                  <th scope="row" className="py-2 text-left font-normal text-dna-muted">{r.label}</th>
                  <td className="py-2 text-right">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={`${current.size}-${String(current[r.key])}`} className="inline-block"
                        initial={reduced ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.25 }}>
                        {current[r.key]}
                      </motion.span>
                    </AnimatePresence>
                    <span className="ml-1 text-dna-muted">{r.unit}</span>
                  </td>
                  {ghostRow && <td className="py-2 pl-3 text-right text-dna-accent">{ghostRow[r.key]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  )
}

export function BikeComponents() {
  const { d, reduced, c } = useBike()
  const [active, setActive] = useState<BikeComponent['id']>(d.components[0].id)
  const geo = d.geometry[Math.floor(d.geometry.length / 2)]
  const m = useMemo(() => frameModel(geo, d.wheelDiameter, d.tyreWidth), [geo, d.wheelDiameter, d.tyreWidth])
  const [vx, vy, vw, vh] = VIEWBOX.split(' ').map(Number)
  const comp = d.components.find((x) => x.id === active)!
  return (
    <Section id="components" kicker="Components" title="Inspect the build" intro={`Select a hotspot or a part name. Specification shown for the ${c.product.variants.builds?.[0]?.name ?? 'standard'} build.`}>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="relative min-w-0 lg:col-span-7">
          <BikeArt geo={geo} wheelDiameter={d.wheelDiameter} tyreWidth={d.tyreWidth} highlight={active} reduced={reduced} title={`Bike with ${comp.name} highlighted`} className="h-auto w-full" />
          {d.components.map((x) => {
            const a = anchorFor(x.id, m)
            const on = x.id === active
            return (
              <button key={x.id} type="button" onClick={() => setActive(x.id)} aria-label={`Show ${x.name}`} aria-pressed={on} tabIndex={-1}
                className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${((a.x - vx) / vw) * 100}%`, top: `${((a.y - vy) / vh) * 100}%` }}>
                <span className={`block h-4 w-4 rounded-full border-2 ${on ? 'border-dna-accent bg-dna-accent' : 'border-dna-ink bg-dna-bg'}`} />
              </button>
            )
          })}
        </div>
        <div className="min-w-0 lg:col-span-5">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Components">
            {d.components.map((x) => (
              <button key={x.id} type="button" role="tab" aria-selected={x.id === active} aria-controls="component-panel" onClick={() => setActive(x.id)}
                className={`dna-data min-h-11 shrink-0 rounded-dna-sm border px-3 text-sm ${x.id === active ? 'border-dna-accent text-dna-accent' : 'border-dna-line text-dna-muted hover:text-dna-ink'}`}>
                {x.name}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={comp.id} id="component-panel" role="tabpanel" className="mt-6 border-t border-dna-accent pt-5"
              initial={reduced ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.28, ease: [0.7, 0, 0.2, 1] }}>
              <h3 className="dna-display text-4xl">{comp.name}</h3>
              <p className="mt-2 text-dna-muted">{comp.summary}</p>
              <dl className="dna-data mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-dna border border-dna-line bg-dna-line">
                {comp.specs.map((s) => (
                  <div key={s.label} className="bg-dna-surface p-3">
                    <dt className="text-xs text-dna-muted">{s.label}</dt>
                    <dd className="mt-1">{specValue(s.value, s.unit)}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  )
}

export function BikeTerrain() {
  const { d, reduced } = useBike()
  return (
    <Section id="terrain" kicker="Terrain" title="Terrain capability" intro="Capability by surface, from the product data (0 = not intended, 100 = designed for it).">
      <ul className="grid gap-5">
        {d.terrain.map((t, i) => (
          <li key={t.label} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-4 md:grid-cols-[12rem_1fr_3rem]">
            <span className="dna-data text-sm">{t.label}</span>
            <span className="relative h-8 border border-dna-line" aria-hidden>
              <span className="absolute inset-0 flex">
                {Array.from({ length: 20 }).map((_, k) => <span key={k} className="flex-1 border-r border-dna-line last:border-r-0" />)}
              </span>
              <motion.span className="absolute inset-y-1 left-1 bg-dna-accent" initial={{ width: 0 }} whileInView={{ width: `calc(${t.score * 100}% - 8px)` }} viewport={{ once: true }}
                transition={reduced ? { duration: 0 } : { duration: 0.9, delay: i * 0.1, ease: [0.7, 0, 0.2, 1] }} />
            </span>
            <span className="dna-data text-right">{Math.round(t.score * 100)}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
