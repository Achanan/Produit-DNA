import { useState } from 'react'
import { gearsOf } from '../../lib/gears'
import { Section } from '../../modules/Section'
import { useStage } from '../../state/stage'

const MAX = 60

/** Speed in the easiest and the hardest gear, computed from the official chainring, cassette and tyre. */
export function BikeGears() {
  const { c } = useStage()
  const g = gearsOf(c.product)
  const [cadence, setCadence] = useState(80)
  if (!g) return null
  const ring = g.ring
  const speed = (cog: number) => g.speed(cog, cadence)
  const rows = [
    { name: 'Vitesse la plus facile', hint: 'Pour les montées', cog: g.big },
    { name: 'Vitesse la plus dure', hint: 'Pour le plat et les descentes', cog: g.small },
  ]
  return (
    <Section id="gears" title="À quelle vitesse roule-t-il ?" intro="Choisissez votre rythme de pédalage. La vitesse est calculée avec le plateau, la cassette et les pneus de la fiche.">
      <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-16">
        <div>
          <label htmlFor="cadence" className="text-sm text-dna-muted">Tours de pédale par minute</label>
          <p className="dna-display mt-2 text-7xl">{cadence}</p>
          <input id="cadence" type="range" min={50} max={110} step={5} value={cadence} onChange={(e) => setCadence(+e.target.value)} className="mt-4 w-full accent-[var(--dna-accent)]" />
        </div>
        <dl className="grid content-center gap-8" aria-live="polite">
          {rows.map((r) => (
            <div key={r.cog}>
              <dt className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium">{r.name}</span><span className="text-sm text-dna-muted">{r.hint}, {ring} × {r.cog} dents</span></dt>
              <dd className="mt-3 grid grid-cols-[1fr_7.5rem] items-center gap-4">
                <span className="h-3 overflow-hidden rounded-full bg-dna-line" aria-hidden>
                  <span className="block h-full rounded-full bg-dna-accent transition-[width] duration-500" style={{ width: `${Math.min(100, (speed(r.cog) / MAX) * 100)}%` }} />
                </span>
                <span className="dna-display text-right text-4xl">{speed(r.cog).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} km/h</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
