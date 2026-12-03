import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { BikeComponent, BikeDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { specValue } from '../../lib/format'
import { BikeArt } from './BikeArt'
import { Photo } from '../../modules/photos'
import { officialPhotos } from '../../lib/photos'
import { recommendSize } from './geometry'

/** Position of each part's photo in the official list. */
const COMPONENT_PHOTO: Record<BikeComponent['id'], number> = { frame: 10, fork: 8, drivetrain: 6, brakes: 8, wheels: 11, cockpit: 7 }

const useBike = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as BikeDetails }
}

const ROWS: { key: keyof BikeDetails['geometry'][number]; label: string; unit: string }[] = [
  { key: 'stack', label: 'Stack', unit: 'mm' },
  { key: 'reach', label: 'Reach', unit: 'mm' },
  { key: 'seatTube', label: 'Tube de selle', unit: 'mm' },
  { key: 'headTubeLength', label: 'Douille de direction', unit: 'mm' },
  { key: 'headTubeAngle', label: 'Angle de direction', unit: '°' },
  { key: 'seatTubeAngle', label: 'Angle de selle', unit: '°' },
  { key: 'chainstay', label: 'Bases', unit: 'mm' },
  { key: 'wheelbase', label: 'Empattement', unit: 'mm' },
  { key: 'topTube', label: 'Tube supérieur', unit: 'mm' },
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
    <Section id="geometry" title="Trouvez votre taille" intro="Les cotes viennent du tableau officiel de Decathlon. Le dessin change avec la taille.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <div className="blueprint-grid rounded-dna border border-dna-line p-2 md:p-4">
            <BikeArt geo={current} ghost={ghostRow} wheelDiameter={d.wheelDiameter} tyreWidth={d.tyreWidth} dims reduced={reduced}
              title={`Cadre taille ${current.size} : stack ${current.stack} mm, reach ${current.reach} mm`} className="h-auto w-full" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex rounded-dna-sm border border-dna-line p-1" role="radiogroup" aria-label="Taille de cadre">
              {d.geometry.map((g) => {
                const on = g.size === current.size
                return (
                  <button key={g.size} type="button" role="radio" aria-checked={on} onClick={() => setSel({ sizeId: g.size })}
                    className={`dna-data relative min-h-11 min-w-12 px-3 text-sm ${on ? 'text-dna-accent-ink' : 'text-dna-muted hover:text-dna-ink'}`}>
                    {on && <motion.span layoutId="geo-size" className="absolute inset-0 rounded-[min(var(--dna-radius),6px)] bg-dna-accent" transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} />}
                    <span className="relative">{g.size}</span>
                  </button>
                )
              })}
            </div>
            <button type="button" aria-pressed={ghostOn} onClick={() => setGhostOn((v) => !v)}
              className={`dna-data inline-flex min-h-11 items-center gap-2 rounded-dna-sm border px-3 text-sm ${ghostOn ? 'border-dna-accent text-dna-accent' : 'border-dna-line text-dna-muted hover:text-dna-ink'}`}>
              {ghostRow ? `Comparé à : ${ghostRow.size}` : 'Comparer avec la taille suivante'}
            </button>
          </div>
        </div>
        <div className="lg:col-span-4">
          <div className="rounded-dna border border-dna-line bg-dna-surface p-5">
            <label htmlFor="rider-height" className="dna-data flex items-center gap-2 text-xs text-dna-muted">
              Votre taille
            </label>
            <p className="dna-data mt-2 text-4xl">{height}<span className="ml-1 text-base text-dna-muted">cm</span></p>
            <input id="rider-height" type="range" min={150} max={200} value={height} onChange={(e) => setHeight(+e.target.value)}
              className="mt-4 w-full accent-[var(--dna-accent)]" aria-valuetext={`${height} centimètres`} />
            <p className="mt-4 text-sm text-dna-muted" aria-live="polite">
              Conseillée : <strong className="dna-data text-dna-ink">{rec.size}</strong> ({rec.riderMin}–{rec.riderMax} cm)
            </p>
            {rec.size !== sel.sizeId && (
              <button type="button" onClick={() => setSel({ sizeId: rec.size })}
                className="dna-data mt-4 min-h-11 w-full rounded-dna-sm bg-dna-accent px-4 text-sm text-dna-accent-ink">
                Choisir la taille {rec.size}
              </button>
            )}
            {rec.size === sel.sizeId && <p className="dna-data mt-4 flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-dna-accent" strokeWidth={1.5} aria-hidden />Taille {rec.size} choisie</p>}
          </div>
          <table className="dna-data mt-6 w-full text-sm">
            <caption className="sr-only">Cotes de la taille {current.size}</caption>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.key} className="border-b border-dna-line">
                  <th scope="row" className="py-2 text-left font-normal text-dna-muted">{r.label}</th>
                  <td className="py-2 text-right">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={`${current.size}-${String(current[r.key])}`} className="inline-block"
                        initial={reduced ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.25 }}>
                        {current[r.key].toLocaleString('fr-FR')}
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

/** Where each part sits on the official side photo, in % of the cropped frame. */
const PART_POS: Record<BikeComponent['id'], { x: number; y: number }> = {
  frame: { x: 58.5, y: 47 }, drivetrain: { x: 49, y: 71 }, brakes: { x: 75, y: 65 }, wheels: { x: 24, y: 39 }, cockpit: { x: 69, y: 22 }, fork: { x: 71, y: 49 },
}

export function BikeComponents() {
  const { d, reduced, c } = useBike()
  const [active, setActive] = useState<BikeComponent['id']>(d.components[0].id)
  const comp = d.components.find((x) => x.id === active)!
  return (
    <Section id="components" title="Regardez chaque pièce" intro="Choisissez une pièce pour voir ses détails.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7"><div className="relative">
          <div className="wall overflow-hidden rounded-dna">
            <Photo src={officialPhotos(c.product.id)[0]} alt={`Vélo vu de côté, pièce : ${comp.name}`} className="exhibit aspect-[16/10] w-full object-cover object-[50%_60%]" />
          </div>
          {d.components.map((x) => {
            const a = PART_POS[x.id]
            const on = x.id === active
            return (
              <button key={x.id} type="button" onClick={() => setActive(x.id)} aria-label={`Voir : ${x.name}`} aria-pressed={on} tabIndex={-1}
                className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${a.x}%`, top: `${a.y}%` }}>
                <span className={`block h-4 w-4 rounded-full border-2 ${on ? 'border-dna-accent bg-dna-accent' : 'border-dna-ink bg-dna-bg'}`} />
              </button>
            )
          })}
        </div></div>
        <div className="min-w-0 lg:col-span-5">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="tablist" aria-label="Composants">
            {d.components.map((x) => (
              <button key={x.id} type="button" role="tab" aria-selected={x.id === active} aria-controls="component-panel" onClick={() => setActive(x.id)}
                className={`dna-data min-h-11 shrink-0 rounded-dna-sm border px-3 text-sm ${x.id === active ? 'border-dna-accent text-dna-accent' : 'border-dna-line text-dna-muted hover:text-dna-ink'}`}>
                {x.name}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={comp.id} id="component-panel" role="tabpanel" className="mt-6 border-t border-dna-accent pt-5"
              initial={reduced ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <Photo src={officialPhotos(c.product.id)[COMPONENT_PHOTO[comp.id]]} alt={`Photo officielle : ${comp.name}`} className="exhibit mb-5 aspect-video w-full rounded-dna object-cover" />
              <h3 className="dna-display text-4xl">{comp.name}</h3>
              <p className="mt-2 text-dna-muted">{comp.summary}</p>
              <dl className="dna-data mt-5 divide-y divide-dna-line border-y border-dna-line">
                {comp.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4 py-3 text-sm">
                    <dt className="text-dna-muted">{s.label}</dt>
                    <dd className="text-right">{specValue(s.value, s.unit)}</dd>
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
  const { d, c } = useBike()
  return (
    <Section id="terrain" title="Sur le terrain" intro="Notes de démonstration : 0 = déconseillé, 100 = idéal.">
      <Photo src={officialPhotos(c.product.id)[2]} alt="Trois cyclistes sur un chemin de terre, près d'un lac" className="mb-8 aspect-[21/9] w-full rounded-dna object-cover" />
      <ul className="grid gap-5">
        {d.terrain.map((t) => (
          <li key={t.label} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-4 md:grid-cols-[12rem_1fr_3rem]">
            <span className="dna-data text-sm">{t.label}</span>
            <span className="relative h-2 rounded-full bg-dna-line" aria-hidden>
              <span className="absolute inset-y-0 left-0 rounded-full bg-dna-accent" style={{ width: `${t.score * 100}%` }} />
            </span>
            <span className="dna-data text-right">{Math.round(t.score * 100)}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
