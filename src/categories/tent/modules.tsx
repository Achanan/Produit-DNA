import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Timer } from 'lucide-react'
import type { TentDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { TentFloorPlan } from './TentArt'

const useTent = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as TentDetails }
}

export function TentPlanner() {
  const { d } = useTent()
  const [people, setPeople] = useState(d.capacity)
  const [gear, setGear] = useState(true)
  const [height, setHeight] = useState(178)
  const fits = height < d.floor.length - 10
  return (
    <Section id="planner" kicker="Trip planner" title="Will we fit?" intro="The floor is drawn to scale. Mats use a common 183 × 51 cm reference size, the bar is your height.">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-dna bg-dna-surface p-4 md:p-8 lg:col-span-8">
          <TentFloorPlan floor={d.floor} vestibules={d.vestibules} people={people} gear={gear} riderCm={height}
            title={`Floor plan ${d.floor.length} by ${d.floor.width} cm with ${people} sleeping mats`} className="h-auto w-full" />
        </div>
        <div className="grid content-start gap-6 lg:col-span-4">
          <fieldset>
            <legend className="mb-3 text-sm text-dna-muted">Sleepers</legend>
            <div className="flex gap-2" role="radiogroup" aria-label="Sleepers">
              {Array.from({ length: d.capacity }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" role="radio" aria-checked={people === n} onClick={() => setPeople(n)}
                  className={`min-h-12 flex-1 rounded-dna-sm border text-lg ${people === n ? 'border-dna-accent bg-dna-accent text-dna-accent-ink' : 'border-dna-line hover:border-dna-ink'}`}>{n}</button>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-12 items-center justify-between gap-3 rounded-dna-sm border border-dna-line px-4">
            <span>Packs in the vestibules</span>
            <input type="checkbox" checked={gear} onChange={(e) => setGear(e.target.checked)} className="h-5 w-5 accent-[var(--dna-accent)]" />
          </label>
          <div>
            <label htmlFor="tent-height" className="text-sm text-dna-muted">Tallest sleeper</label>
            <p className="dna-display text-4xl">{height} cm</p>
            <input id="tent-height" type="range" min={150} max={205} value={height} onChange={(e) => setHeight(+e.target.value)} className="mt-2 w-full accent-[var(--dna-accent)]" />
            <p className="mt-3 text-sm" aria-live="polite">
              {fits ? `Comfortable — ${d.floor.length - height} cm to spare along the ${d.floor.length} cm floor.` : `Tight — the floor is ${d.floor.length} cm long.`}
            </p>
          </div>
        </div>
      </div>
    </Section>
  )
}

export function TentWeather() {
  const { d, reduced } = useTent()
  const max = Math.max(d.hydrostaticHead.fly, d.hydrostaticHead.floor)
  const cols = [
    { label: 'Flysheet', v: d.hydrostaticHead.fly },
    { label: 'Groundsheet', v: d.hydrostaticHead.floor },
  ]
  return (
    <Section id="weather" kicker="Weather" title="Waterproofing" intro="Water column (hydrostatic head): the height of water a fabric holds back before it seeps through. Higher is more waterproof.">
      <div className="flex items-end gap-8 md:gap-16">
        {cols.map((col, i) => (
          <div key={col.label} className="flex flex-col items-center">
            <p className="dna-display mb-3 text-3xl md:text-4xl">{col.v.toLocaleString('en-GB')}<span className="ml-1 text-base">mm</span></p>
            <div className="relative h-56 w-20 overflow-hidden rounded-dna border-2 border-dna-ink md:w-28" role="img" aria-label={`${col.label}: ${col.v} mm`}>
              <motion.div className="absolute inset-x-0 bottom-0 bg-dna-accent" initial={{ height: 0 }} whileInView={{ height: `${(col.v / max) * 100}%` }} viewport={{ once: true }}
                transition={reduced ? { duration: 0 } : { duration: 1.4, delay: i * 0.25, ease: [0.22, 1, 0.36, 1] }} />
            </div>
            <p className="mt-3 text-sm text-dna-muted">{col.label}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function TentPitch() {
  const { d, reduced } = useTent()
  const [step, setStep] = useState(0)
  const done = step >= d.pitchSteps.length
  return (
    <Section id="pitch" kicker="Pitching" title={`Up in about ${d.pitchMinutes} minutes`}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
        <ol className="grid gap-3">
          {d.pitchSteps.map((s, i) => {
            const state = i < step ? 'done' : i === step ? 'now' : 'next'
            return (
              <li key={s} className={`flex items-start gap-4 rounded-dna p-4 transition-colors duration-500 ${state === 'now' ? 'bg-dna-surface' : ''}`} aria-current={state === 'now' ? 'step' : undefined}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-sm ${state === 'done' ? 'border-dna-accent bg-dna-accent text-dna-accent-ink' : state === 'now' ? 'border-dna-ink' : 'border-dna-line text-dna-muted'}`}>
                  {state === 'done' ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
                </span>
                <span className={state === 'next' ? 'text-dna-muted' : ''}>{s}</span>
              </li>
            )
          })}
        </ol>
        <div className="flex flex-col justify-center rounded-dna border border-dna-line p-6 md:p-10">
          <Timer className="h-8 w-8 text-dna-accent" aria-hidden />
          <AnimatePresence mode="wait">
            <motion.p key={step} className="dna-display mt-4 text-3xl md:text-4xl" aria-live="polite"
              initial={reduced ? false : { opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              {done ? 'Pitched. Time to sleep in.' : `Step ${step + 1} of ${d.pitchSteps.length}`}
            </motion.p>
          </AnimatePresence>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(done ? 0 : step + 1)} className="min-h-12 rounded-dna-sm bg-dna-accent px-6 font-semibold text-dna-accent-ink">
              {done ? 'Start again' : step === d.pitchSteps.length - 1 ? 'Finish' : 'Next step'}
            </button>
            {step > 0 && !done && <button type="button" onClick={() => setStep(step - 1)} className="min-h-12 rounded-dna-sm border border-dna-line px-5">Back</button>}
          </div>
        </div>
      </div>
    </Section>
  )
}
