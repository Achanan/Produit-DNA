import { useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus } from 'lucide-react'
import type { BikeComponent, BikeDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { specValue } from '../../lib/format'
import { BikeArt } from './BikeArt'
import { CutPhoto, Photo } from '../../modules/photos'
import { officialPhotos } from '../../lib/photos'
import { heightNotCovered, noGeometry, sizeForHeight } from '../../lib/sizing'
import { radio } from '../../lib/arrows'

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
  const rec = sizeForHeight(d.geometry, height)
  // A chosen size without official figures shows nothing: never another size's frame.
  const current = sel.sizeId ? d.geometry.find((g) => g.size === sel.sizeId) : rec
  const idx = current ? d.geometry.indexOf(current) : -1
  const other = current && d.geometry[idx === d.geometry.length - 1 ? idx - 1 : idx + 1]
  const ghostRow = ghostOn ? other : undefined
  const noFrame = sel.sizeId ? noGeometry(sel.sizeId) : 'Choisissez une taille pour voir ses cotes.'

  return (
    <Section id="geometry" title="Trouvez votre taille" intro="Les cotes viennent du tableau officiel de Decathlon. Le dessin change avec la taille.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <div className="blueprint-grid rounded-dna border border-dna-line p-2 md:p-4">
            {current ? (
              <BikeArt geo={current} ghost={ghostRow} wheelDiameter={d.wheelDiameter} tyreWidth={d.tyreWidth} dims reduced={reduced}
                title={`Cadre taille ${current.size} : stack ${current.stack} mm, reach ${current.reach} mm`} className="h-auto w-full" />
            ) : (
              <div className="grid min-h-64 place-items-center p-6 text-center" role="status">
                <p className="max-w-md text-lg">{noFrame}{sel.sizeId && ' Vous pouvez quand même choisir cette taille pour l’achat de démonstration.'}</p>
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex rounded-dna-sm border border-dna-line p-1" role="radiogroup" aria-label="Taille de cadre">
              {d.geometry.map((g) => {
                const on = g.size === current?.size
                return (
                  <button key={g.size} {...radio(d.geometry.map((x) => x.size), current?.size, g.size)} onClick={() => setSel({ sizeId: g.size })}
                    className={`dna-data relative min-h-11 min-w-12 px-3 text-sm ${on ? 'text-dna-accent-ink' : 'text-dna-muted hover:text-dna-ink'}`}>
                    {on && <motion.span layoutId="geo-size" className="absolute inset-0 rounded-[min(var(--dna-radius),6px)] bg-dna-accent" transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} />}
                    <span className="relative">{g.size}</span>
                  </button>
                )
              })}
            </div>
            {other && <button type="button" aria-pressed={ghostOn} onClick={() => setGhostOn((v) => !v)}
              className={`dna-data inline-flex min-h-11 items-center gap-2 rounded-dna-sm border px-3 text-sm ${ghostOn ? 'border-dna-accent text-dna-accent' : 'border-dna-line text-dna-muted hover:text-dna-ink'}`}>
              Comparer avec la taille {other.size}
            </button>}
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
              {rec ? <>Conseillée : <strong className="dna-data text-dna-ink">{rec.size}</strong> ({rec.riderMin}–{rec.riderMax} cm)</> : heightNotCovered(d.geometry, height)}
            </p>
            {rec && rec.size !== sel.sizeId && (
              <button type="button" onClick={() => setSel({ sizeId: rec.size })}
                className="dna-data mt-4 min-h-11 w-full rounded-dna-sm bg-dna-accent px-4 text-sm text-dna-accent-ink">
                Choisir la taille {rec.size}
              </button>
            )}
            {rec && rec.size === sel.sizeId && <p className="dna-data mt-4 flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-dna-accent" strokeWidth={1.5} aria-hidden />Taille {rec.size} choisie</p>}
          </div>
          {current && <table className="dna-data mt-6 w-full text-sm">
            <caption className="sr-only">{ghostRow ? `Cotes de la taille ${current.size} comparées à la taille ${ghostRow.size}` : `Cotes de la taille ${current.size}`}</caption>
            <thead>
              <tr className="border-b border-dna-line">
                <th scope="col" className="py-2 text-left font-normal text-dna-muted">Cote</th>
                <th scope="col" className="py-2 text-right font-medium">Taille {current.size}</th>
                {ghostRow && <th scope="col" className="py-2 pl-3 text-right font-medium text-dna-accent">Taille {ghostRow.size}</th>}
              </tr>
            </thead>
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
                  {ghostRow && <td className="py-2 pl-3 text-right text-dna-accent">{ghostRow[r.key].toLocaleString('fr-FR')}<span className="ml-1">{r.unit}</span></td>}
                </tr>
              ))}
            </tbody>
          </table>}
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
  const [active, setActive] = useState<BikeComponent['id'] | null>(d.components[0].id)
  const [hover, setHover] = useState<BikeComponent['id'] | null>(null)
  const hot = hover ?? active
  return (
    <Section id="components" title="Regardez chaque pièce" intro="Touchez un numéro sur le vélo ou une ligne de la liste.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <div className="bike-parts relative lg:sticky lg:top-36">
            <div className="wall overflow-hidden rounded-dna">
              <CutPhoto src={officialPhotos(c.product.id)[0]} alt="Vélo vu de côté" className="exhibit aspect-[16/10] w-full object-cover object-[50%_60%]" />
            </div>
            {d.components.map((x, i) => {
              const a = PART_POS[x.id]
              return (
                <button key={x.id} type="button" tabIndex={-1} aria-hidden data-tip={x.name} className={`pin ${a.x > 55 ? 'tip-left' : ''} ${x.id === hot ? 'is-hot' : ''}`}
                  style={{ left: `${a.x}%`, top: `${a.y}%`, '--pi': i } as CSSProperties}
                  onMouseEnter={() => setHover(x.id)} onMouseLeave={() => setHover(null)} onClick={() => setActive(x.id)}>
                  <span className="pin-dot">{i + 1}</span>
                </button>
              )
            })}
          </div>
        </div>
        <ul className="min-w-0 lg:col-span-5">
          {d.components.map((x, i) => {
            const open = x.id === active
            return (
              <li key={x.id} className={`border-t border-dna-line last:border-b ${x.id === hot ? 'is-hot' : ''}`} onMouseEnter={() => setHover(x.id)} onMouseLeave={() => setHover(null)}>
                <h3>
                  <button type="button" aria-expanded={open} aria-controls={`part-${x.id}`} onClick={() => setActive(open ? null : x.id)}
                    className={`grid w-full grid-cols-[72px_1fr_auto] items-center gap-4 py-3 text-left ${x.id === hot ? 'is-hot' : ''}`}>
                    <span className="look-media"><Photo src={officialPhotos(c.product.id)[COMPONENT_PHOTO[x.id]]} alt="" small /><span className="look-num" aria-hidden>{i + 1}</span></span>
                    <span><span className="dna-display block text-2xl">{x.name}</span><span className="mt-1 block text-sm font-normal text-dna-muted">{x.summary}</span></span>
                    <Plus className={`h-5 w-5 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} strokeWidth={1.3} aria-hidden />
                  </button>
                </h3>
                <div id={`part-${x.id}`} hidden={!open}>
                  <motion.dl key={String(open)} className="dna-data divide-y divide-dna-line pb-3 pl-[88px]" initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
                    {x.specs.map((s) => (
                      <div key={s.label} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-dna-muted">{s.label}</dt><dd className="text-right">{specValue(s.value, s.unit)}</dd></div>
                    ))}
                  </motion.dl>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}

export function BikeTerrain() {
  const { d, c, reduced } = useBike()
  const best = d.terrain.reduce((a, b) => (b.score > a.score ? b : a))
  const [label, setLabel] = useState(best.label)
  const t = d.terrain.find((x) => x.label === label)!
  const score = Math.round(t.score * 100)
  const word = score >= 90 ? 'Idéal' : score >= 70 ? 'Très à l’aise' : score >= 50 ? 'Possible' : 'Difficile'
  return (
    <section id="section-terrain" aria-labelledby="terrain-title" className="bike-terrain scroll-mt-28">
      <Photo src={officialPhotos(c.product.id)[2]} alt="Trois cyclistes sur un chemin de terre, près d'un lac" />
      <div className="bike-terrain-in">
        <h2 id="terrain-title" className="dna-display text-4xl md:text-6xl">Sur le terrain</h2>
        <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Type de terrain">
          {d.terrain.map((x) => (
            <button key={x.label} {...radio(d.terrain.map((t) => t.label), label, x.label)} onClick={() => setLabel(x.label)}
              className={`min-h-11 rounded-full border px-4 text-sm ${x.label === label ? 'border-white bg-white text-[#14171C]' : 'border-white/60 hover:border-white'}`}>{x.label}</button>
          ))}
        </div>
        <div aria-live="polite" className="mt-8">
          <p className="dna-display text-5xl md:text-7xl">{word}</p>
          <p className="mt-2">{score} sur 100</p>
        </div>
        <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-white/30" aria-hidden>
          <motion.span className="block h-full origin-left bg-white" animate={{ scaleX: t.score }} initial={false} transition={reduced ? { duration: 0 } : { duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
        </span>
        <p className="mt-4 text-sm">Notes de démonstration.</p>
      </div>
    </section>
  )
}

export { BikeGears } from './BikeGears'
