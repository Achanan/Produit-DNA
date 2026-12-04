import { useEffect, useRef, useState } from 'react'
import type { TentDetails } from '../../data/types'
import { Section } from '../../modules/Section'
import { useStage } from '../../state/stage'

const useTent = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as TentDetails }
}
const TENT = `${import.meta.env.BASE_URL}tente.svg`
/** Tent drawing at each step: folded, opening, standing, pegged. */
const POSE = ['scale(.5,.12)', 'scale(.8,.55)', 'translateX(6%)', 'none']

export function TentSetup() {
  const { d, reduced } = useTent()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timer = useRef(0)
  useEffect(() => {
    if (!playing) return
    timer.current = window.setTimeout(() => (step < d.steps.length - 1 ? setStep(step + 1) : setPlaying(false)), 1400)
    return () => clearTimeout(timer.current)
  }, [playing, step, d.steps.length])
  return (
    <Section id="setup" title="Montée en une minute" intro="Suivez les étapes ou touchez celle qui vous intéresse.">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div className="tent-ground">
          <img src={TENT} alt="" style={{ transform: POSE[step], transition: reduced ? 'none' : undefined }} />
        </div>
        <div>
          <ol className="grid gap-2">
            {d.steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => { setPlaying(false); setStep(i) }}
                  className={`grid w-full grid-cols-[2.5rem_1fr] rounded-dna border p-4 text-left ${i === step ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line bg-dna-surface'}`}>
                  <b className="text-xl">{i + 1}</b><span><span className="block font-medium">{s.title}</span><span className={i === step ? '' : 'text-dna-muted'}>{s.body}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => { setStep(0); setPlaying(true) }} className="mt-4 min-h-12 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink">Voir le montage</button>
          <p className="sr-only" role="status">{playing ? `Étape ${step + 1} : ${d.steps[step].title}` : ''}</p>
        </div>
      </div>
    </Section>
  )
}

export function TentWeather() {
  const { d, reduced } = useTent()
  const [wind, setWind] = useState(30)
  const [rain, setRain] = useState(true)
  const ok = wind <= d.windMax
  return (
    <Section id="weather" title="Quel temps fait-il ?" intro="Réglez la météo et comparez-la aux tests de la fiche.">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className={`tent-ground tent-weather ${rain ? 'is-rain' : ''}`}>
          <img src={TENT} alt="" style={{ transform: `skewX(${-wind / 9}deg)`, transition: reduced ? 'none' : undefined }} />
        </div>
        <div>
          <label htmlFor="wind" className="flex items-baseline justify-between font-medium"><span>Vent</span><span className="dna-display text-4xl">{wind} km/h</span></label>
          <input id="wind" type="range" min={0} max={90} step={5} value={wind} onChange={(e) => setWind(+e.target.value)} className="mt-3 w-full accent-[var(--dna-accent)]" aria-valuetext={`${wind} kilomètres par heure`} />
          <p className="mt-2 text-xl font-medium" aria-live="polite">{ok ? 'Dans la limite du test en soufflerie' : 'Au-delà du vent testé'}</p>
          <p className="mt-1 text-dna-muted">Testée à {d.windMax} km/h (force 6), avec tous les haubans tendus.</p>
          <button type="button" aria-pressed={rain} onClick={() => setRain((v) => !v)} className={`mt-6 min-h-12 rounded-dna-sm border px-5 ${rain ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line bg-dna-surface'}`}>Pluie</button>
          {rain && <p className="mt-3 text-dna-muted">Testée sous une douche de {d.rainLitres} litres par heure pendant {d.rainHours} heures. Toutes les coutures sont étanchées.</p>}
        </div>
      </div>
    </Section>
  )
}

export function TentSpace() {
  const { d } = useTent()
  const [n, setN] = useState(2)
  const free = d.width - n * d.bed
  return (
    <Section id="space" title="Qui dort dedans ?" intro="Le plan de la chambre, vu du dessus.">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <svg viewBox={`-2 -2 ${d.width + 4} ${d.length + 4}`} className="tent-plan" role="img" aria-label={`Chambre de ${d.width} sur ${d.length} cm avec ${n} couchage${n > 1 ? 's' : ''} de ${d.bed} cm`}>
          <rect width={d.width} height={d.length} rx="8" className="room" />
          {Array.from({ length: n }, (_, i) => (
            <g key={i} transform={`translate(${i * d.bed} 0)`}><rect x="3" y="6" width={d.bed - 6} height={d.length - 12} rx="12" className="bed" /><circle cx={d.bed / 2} cy="32" r="13" className="head" /><rect x="14" y="50" width={d.bed - 28} height="128" rx="20" className="body" /></g>
          ))}
        </svg>
        <div>
          <div className="flex gap-2" role="radiogroup" aria-label="Nombre de personnes">
            {Array.from({ length: d.people }, (_, i) => i + 1).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={k === n} onClick={() => setN(k)} className={`min-h-12 rounded-dna-sm border px-5 ${k === n ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line bg-dna-surface'}`}>{k} personne{k > 1 ? 's' : ''}</button>
            ))}
          </div>
          <p className="dna-display mt-6 text-4xl" aria-live="polite">{free ? `${free} cm libres pour les sacs` : 'Complet : les sacs restent dehors'}</p>
          <p className="mt-3 text-dna-muted">Chambre de {d.width} × {d.length} cm. Matelas de {d.bed} cm de large au plus. Hauteur de {d.height} cm : on s'assoit, on ne se tient pas debout.</p>
          <p className="mt-3">Dans le coffre : housse de {d.pack.w} × {d.pack.h} × {d.pack.d} cm, {d.pack.kg.toLocaleString('fr-FR')} kg.</p>
        </div>
      </div>
    </Section>
  )
}
