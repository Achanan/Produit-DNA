import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { officialOf } from '../data'
import { money } from '../lib/format'
import { pageOf } from '../lib/pages'
import { Photo } from '../modules/photos'
import { usePrefs } from '../state/prefs'
import { Cursor } from './Cursor'
import { exhibits } from './exhibits'
import { useRing } from './useRing'

const N = exhibits.length
const BODIES = N * 2
const SPEED = 5000
const cutout = (id: string) => `${import.meta.env.BASE_URL}cutouts/${id}.webp`

/** Home page: both products on a turning ring, with the parts of the front one listed beside it. */
export function Runway() {
  const { prefs } = usePrefs()
  const reduced = !!useReducedMotion() || prefs.calm
  const stage = useRef<HTMLDivElement>(null)
  const [wanted, setWanted] = useState(true)
  const playing = wanted && !reduced
  const [hold, setHold] = useState(false)
  const [hot, setHot] = useState<number | null>(null)
  const [said, setSaid] = useState('')
  const ring = useRing(stage, N, BODIES, reduced)
  const { index, step } = ring
  const ex = exhibits[index]
  const p = ex.product

  // The hint goes away once the visitor has turned the ring.
  const [used, setUsed] = useState(false)
  if (ring.dragging && !used) setUsed(true)

  const [seen, setSeen] = useState(index)
  if (seen !== index) { setSeen(index); setHot(null) }

  useEffect(() => {
    if (!playing || hold || ring.dragging) return
    const t = setTimeout(() => { if (!document.hidden) step(1) }, SPEED)
    return () => clearTimeout(t)
  }, [playing, hold, ring.dragging, index, step])

  /** A move asked for by the visitor is announced; the automatic ones stay quiet. */
  const ask = (by: number) => {
    setUsed(true)
    step(by)
    setSaid(`Vue ${((index + by + BODIES) % N) + 1} sur ${N} : ${exhibits[(index + by + BODIES) % N].name}`)
  }

  return (
    <div className="runway grid lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="runway-left flex min-w-0 flex-col">
        <div className="grid items-end gap-x-10 gap-y-4 px-5 pt-8 md:px-10 md:pt-10 xl:grid-cols-[1fr_17rem]">
          <h1 className="shell-title text-[2rem] sm:text-5xl lg:text-[3.25rem]">
            <span className="block">Chaussette, vélo, tente.</span>
            <span className="block text-shell-muted">Trois pages sans rien en commun.</span>
          </h1>
          <p className="max-w-sm border-l-2 border-current pl-3 text-sm leading-relaxed text-pretty">
            Musée des réussites 2006–2046. Vous revenez de 2046 : chaque objet vous dit comment le choisir, le réparer et le transmettre.
          </p>
        </div>
        <div ref={stage} role="region" aria-roledescription="carrousel" aria-label="Les objets de la salle. Flèches gauche et droite pour tourner, espace pour arrêter ou reprendre." tabIndex={0}
          className={`ring-stage ${ring.dragging ? 'is-dragging' : ''}`}
          onFocus={(e) => setHold(e.currentTarget.matches(':focus-visible'))} onBlur={() => setHold(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); ask(1) }
            if (e.target !== e.currentTarget && e.key === ' ') return
            if (e.key === ' ') { e.preventDefault(); setWanted((v) => !v); setSaid(wanted ? 'Rotation arrêtée' : 'Rotation reprise') }
            if (e.key === 'ArrowLeft') { e.preventDefault(); ask(-1) }
          }}>
          {Array.from({ length: BODIES }, (_, a) => {
            const x = exhibits[a % N]
            // Steps from this body to the front, the short way round (there are two copies of each view).
            const isFront = a % N === index
            return (
              <div key={a} data-body data-front={isFront || undefined} className="ring-body" style={{ '--size': x.size, '--ratio': x.ratio } as CSSProperties}>
                <span className="ring-shadow" aria-hidden />
                <a href={pageOf(x.product.id)} tabIndex={-1} aria-hidden draggable={false} className="block h-full w-full"
                  onClick={(e) => {
                    if (e.ctrlKey || e.metaKey) return
                    const s = stage.current!.getBoundingClientRect()
                    const b = e.currentTarget.getBoundingClientRect()
                    const off = b.left + b.width / 2 - (s.left + s.width / 2)
                    if (isFront && Math.abs(off) < s.width * 0.1) return
                    // Not the front one: bring it here instead of opening its page.
                    e.preventDefault()
                    if (isFront) ask(off > 0 ? 1 : -1)
                    else {
                      let d = (a % N) - index
                      if (off > 0 && d < 0) d += N
                      if (off < 0 && d > 0) d -= N
                      ask(d)
                    }
                  }}>
                  <img src={cutout(x.cutout)} alt="" draggable={false} decoding="async" />
                </a>
                {isFront && ring.still && x.pieces.map((z, i) => (
                  <button key={z.label} type="button" tabIndex={-1} aria-hidden className={`pin ${hot === i ? 'is-hot' : ''}`} data-tip={z.label}
                    style={{ left: `${z.x}%`, top: `${z.y}%`, '--pi': i } as CSSProperties}
                    onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onClick={() => setHot(i)}>
                    <span className="pin-dot">{i + 1}</span>
                  </button>
                ))}
              </div>
            )
          })}
          {!reduced && <span key={index} className="ring-sweep" aria-hidden />}
          <button type="button" className="ring-arrow left-3 md:left-6" aria-label="Objet précédent" onClick={() => ask(-1)}><ArrowLeft strokeWidth={1.4} aria-hidden /></button>
          <button type="button" className="ring-arrow right-3 md:right-6" aria-label="Objet suivant" onClick={() => ask(1)}><ArrowRight strokeWidth={1.4} aria-hidden /></button>
          <p className="ring-hint" data-hidden={used || undefined} aria-hidden><MoveHorizontal strokeWidth={1.4} /> Glissez pour voir les autres objets</p>
          <Cursor stage={stage} dragging={ring.dragging} />
        </div>
        <p className="sr-only" aria-live="polite">{said}</p>
      </div>

      <section aria-labelledby="look-title" className="flex min-w-0 flex-col border-t border-shell-line bg-shell-raised lg:border-l lg:border-t-0"
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
        <div className="flex items-baseline justify-between gap-3 px-5 pb-4 pt-8 md:px-8 lg:pt-10">
          <h2 id="look-title" className="text-lg">Dans cette vue</h2>
          <span className="text-sm text-shell-muted">{ex.name}</span>
        </div>
        <ul key={index} className="grid flex-1 content-start px-5 md:px-8">
          {ex.pieces.map((z, i) => (
            <li key={z.label} className={`look-row ${hot === i ? 'is-hot' : ''}`} style={{ '--i': i } as CSSProperties} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}>
              <span className="look-media"><Photo src={z.photo} alt="" small /><span className="look-num" aria-hidden>{i + 1}</span></span>
              <span className="min-w-0"><span className="block font-medium">{z.label}</span><span className="mt-1 block text-sm leading-snug text-shell-muted">{z.text}</span></span>
            </li>
          ))}
        </ul>
        <div className="border-t border-shell-line px-5 pb-6 pt-5 md:px-8">
          <p className="object-label"><b>N° {officialOf(p.id)?.ref ?? p.ref}</b><span className="text-shell-muted">{p.brand}</span></p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <p className="text-xl font-medium">{p.name}</p>
            <p className="shrink-0 text-lg">{money(p.price.amount)}</p>
          </div>
          <a href={pageOf(p.id)} className="btn-solid look-cta mt-4 flex min-h-14 items-center justify-center gap-3 font-medium">
            {{ bike: 'Ouvrir la page du vélo', socks: 'Ouvrir la page des chaussettes', tent: 'Ouvrir la page de la tente' }[p.details!.kind]} <ArrowRight className="h-5 w-5" strokeWidth={1.4} aria-hidden />
          </a>
        </div>
      </section>
    </div>
  )
}
