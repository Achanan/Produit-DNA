import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react'
import { officialOf } from '../../data'
import { officialPhotos } from '../../lib/photos'
import { gearsOf } from '../../lib/gears'
import { specValue } from '../../lib/format'
import { BuyPanel } from '../../modules/BuyPanel'
import { BIKE_ALT, Photo } from '../../modules/photos'
import { useStage } from '../../state/stage'
import { SpeedLines } from './SpeedLines'
import { onRide, ride } from './ride'

/** Official photos that also exist without their background. */
const CUTOUTS = new Set(['8766974-0', '8766974-1', '8766974-3'])

/** The bike stands in front of its own name; every official photo can take its place. */
export const BikeHero = forwardRef<HTMLDivElement>(function BikeHero(_, buyRef) {
  const { c, sel, reduced } = useStage()
  const p = c.product
  const photos = officialPhotos(p.id, sel.colorId)
  const [at, setAt] = useState(0)
  const src = photos[at] ?? photos[0]
  const gears = gearsOf(p)
  const [rolling, setRolling] = useState(!reduced)
  const go = rolling && !reduced
  const stage = useRef<HTMLDivElement>(null)
  const dial = useRef<HTMLSpanElement>(null)
  // Cruise at 80 turns a minute in the hardest gear, as computed in the gears section.
  const cruise = gears ? gears.speed(gears.small, 80) : 30
  useEffect(() => {
    ride.want = go ? cruise : 0
    if (reduced) return
    let turn = 0, road = 0
    const stop = onRide((dt) => {
      const el = stage.current
      if (!el) return
      turn = (turn + ride.kmh * dt * 22) % 360
      road = (road - ride.kmh * dt * 26) % 240
      el.style.setProperty('--turn', `${turn.toFixed(1)}deg`)
      el.style.setProperty('--road', `${road.toFixed(1)}px`)
      el.style.setProperty('--fast', Math.min(1, ride.kmh / 40).toFixed(3))
      if (dial.current) dial.current.textContent = String(Math.round(ride.kmh))
    })
    return () => { stop(); ride.want = 0 }
  }, [go, reduced, cruise])
  const cut = CUTOUTS.has(src)
  const alt = `${p.name} : ${BIKE_ALT[at] ?? `photo ${at + 1}`}`
  const items = p.specs.flatMap((g) => g.items)
  const facts = [
    { k: 'Poids, taille M', i: items.find((i) => i.unit === 'kg') },
    { k: 'Groupe', i: items.find((i) => i.label === 'Groupe') },
    { k: 'Cassette', i: items.find((i) => i.label === 'Cassette') },
    { k: 'Pneu maximum', i: items.find((i) => /pneu max/i.test(i.label)) },
  ].flatMap((f) => (f.i ? [{ k: f.k, v: specValue(f.i.value, f.i.unit) }] : []))
  return (
    <div>
      <div className="bike-hero lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
        <div ref={stage} className="bike-stage">
          {!reduced && <SpeedLines count={46} alpha={0.75} />}
          <div className="relative z-0 px-5 pt-6 md:px-10 md:pt-8">
            <p className="object-label"><b>N° {officialOf(p.id)?.ref ?? p.id}</b><span>{p.brand}</span></p>
            <h1 className="dna-display bike-title">{p.name}</h1>
          </div>
          <div className={`bike-view ${cut ? 'is-cut' : ''}`}>
            <AnimatePresence mode="popLayout" initial={!reduced}>
              <motion.div key={src} className="absolute inset-0 flex items-end justify-center"
                initial={reduced ? false : { x: 160, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduced ? { opacity: 0 } : { x: -120, opacity: 0 }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 95, damping: 19.5 }}>
                {cut ? (
                  <span className={`bike-cut ${at === 0 ? 'is-side' : ''}`}>
                    <span className="ring-shadow" aria-hidden />
                    {at === 0 && !reduced && <><span className="spin rear" aria-hidden /><span className="spin front" aria-hidden /></>}
                    <img src={`${import.meta.env.BASE_URL}cutouts/${src}.webp`} alt={alt} draggable={false} />
                  </span>
                ) : <Photo src={src} alt={alt} className="h-full w-full object-contain" />}
              </motion.div>
            </AnimatePresence>
          </div>
          <span className="bike-road" aria-hidden />
          {!reduced && (
            <div className="bike-dial">
              <p aria-hidden><span ref={dial}>0</span><small>km/h</small></p>
              <button type="button" onClick={() => setRolling((v) => !v)}>{rolling ? <Pause aria-hidden /> : <Play aria-hidden />}{rolling ? 'Freiner' : 'Rouler'}</button>
            </div>
          )}
          <div className="no-scrollbar relative z-10 flex gap-2 overflow-x-auto px-5 pb-5 pt-3 md:px-10" role="group" aria-label="Choisir une photo">
            {photos.map((id, k) => (
              <button key={id} type="button" aria-pressed={k === at} aria-label={`Photo ${k + 1} : ${BIKE_ALT[k] ?? ''}`} onClick={() => setAt(k)} className="bike-thumb">
                <Photo src={id} alt="" small className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col border-dna-line bg-dna-surface px-5 py-8 md:px-10 lg:border-l lg:px-8">
          <p className="text-2xl leading-snug text-pretty">{p.tagline}</p>
          <p className="mb-6 mt-3 leading-relaxed text-dna-muted text-pretty">{p.description}</p>
          <div className="bike-buy lg:mt-auto"><BuyPanel ref={buyRef} /></div>
        </div>
      </div>
      <dl className="grid grid-cols-2 border-b border-dna-line lg:grid-cols-4">
        {facts.map((f, i) => (
          <motion.div key={f.k} className="bike-fact" style={{ '--i': i } as CSSProperties}
            initial={reduced ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: reduced ? 0 : i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <dt className="text-sm text-dna-muted">{f.k}</dt>
            <dd className="dna-display mt-2 text-3xl md:text-5xl">{f.v}</dd>
          </motion.div>
        ))}
      </dl>
    </div>
  )
})
