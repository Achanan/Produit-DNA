import { motion } from 'framer-motion'
import { forwardRef, useState, type CSSProperties } from 'react'
import { BuyPanel } from '../../modules/BuyPanel'
import type { TentDetails } from '../../data/types'
import { useStage } from '../../state/stage'

const STARS = Array.from({ length: 46 }, (_, i) => ({ left: `${(i * 37.7) % 100}%`, top: `${(i * 23.3) % 58}%`, opacity: 0.4 + (i % 5) * 0.14 }))

/** The visitor moves the hour: outside gets light or dark, inside stays black. */
export const TentHero = forwardRef<HTMLDivElement>(function TentHero(_, buyRef) {
  const { c, reduced, item } = useStage()
  const p = c.product
  const d = p.details as TentDetails
  const [hour, setHour] = useState(13)
  const [inside, setInside] = useState(false)
  // 0 at night, 1 at 13 h. A simple curve, for the drawing only.
  const light = Math.max(0, Math.cos(((hour - 13) / 8) * (Math.PI / 2)))
  const out = Math.round(light * 100)
  const within = Math.round(out * (100 - d.dark)) / 100
  const sun = (hour - 5) / 16
  const vars = { '--light': light, '--sx': `${8 + sun * 84}%`, '--sy': `${62 - Math.sin(Math.PI * Math.min(1, Math.max(0, sun))) * 50}%` } as CSSProperties
  return (
    <div>
      <div className={`camp ${inside ? 'is-inside' : ''}`} style={vars}>
        <div className="camp-sky" aria-hidden>
          <span className="camp-day" />
          <span className="camp-stars">{STARS.map((s, i) => <i key={i} style={s} />)}</span>
          <span className="camp-sun" /><span className="camp-moon" />
          <svg className="camp-hills" viewBox="0 0 1200 300" preserveAspectRatio="none"><path d="M0 150 180 60l130 90L520 20l190 140 150-70 170 80 170-60v190H0Z" fill="#5F8577" /><path d="M0 210c200-60 380-40 600-10s420 0 600-40v140H0Z" fill="#34594B" /></svg>
          <span className="camp-ground" />
        </div>
        <motion.img src={`${import.meta.env.BASE_URL}tente.svg`} alt="Dessin de la tente, vue de face" className="camp-tent"
          initial={reduced ? false : { scaleX: 0.25, scaleY: 0.06 }} animate={{ scaleX: 1, scaleY: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 11, delay: 0.25 }} />
        <div className="camp-inside" aria-hidden={!inside}><p>{inside && `Dedans, à ${hour} h`}</p></div>
        <div className="camp-panel">
          <label htmlFor="hour" className="flex items-baseline justify-between gap-4"><span>Changez l'heure</span><b className="text-2xl tabular-nums">{hour} h</b></label>
          <input id="hour" type="range" min={5} max={23} value={hour} onChange={(e) => setHour(+e.target.value)} aria-valuetext={`${hour} heures, lumière dehors ${out} %`} />
          <dl className="grid grid-cols-2 gap-4"><div><dt>Lumière dehors</dt><dd>{out} %</dd></div><div><dt>Lumière dedans</dt><dd>{within.toLocaleString('fr-FR')} %</dd></div></dl>
          <button type="button" aria-pressed={inside} onClick={() => setInside((v) => !v)}>{inside ? 'Sortir de la tente' : 'Entrer dans la tente'}</button>
          <p className="text-sm">Dessin simulé, d'après les {d.dark} % d'obscurité de la fiche.</p>
        </div>
      </div>
      <motion.div variants={item} initial="hidden" animate="show" className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:px-10 lg:grid-cols-[1fr_400px]">
        <div>
          <p className="object-label mb-5"><b>N° {p.ref}</b><span className="text-dna-muted">{p.brand}, {c.kicker.toLowerCase()}</span></p>
          <h1 className="dna-display text-5xl sm:text-6xl lg:text-7xl">{p.name}</h1>
          <p className="mt-5 text-2xl text-dna-muted">{p.tagline}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty">{p.description}</p>
          <ul className="camp-facts">
            <li><b>1 min</b>pour la monter, environ</li><li><b>{d.people}</b>places</li><li><b>{d.dark} %</b>d'obscurité</li>
          </ul>
        </div>
        <BuyPanel ref={buyRef} />
      </motion.div>
    </div>
  )
})
