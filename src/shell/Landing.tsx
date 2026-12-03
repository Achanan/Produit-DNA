import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { compositions } from '../data/compositions'
import { themeToVars } from '../engine/theme'
import { TRAIT_ORDER } from '../engine/dna'
import { Fingerprint } from '../modules/Fingerprint'
import { ProductArt } from '../modules/ProductArt'
import { money } from '../lib/format'
import { Mark } from './Header'

export function Landing({ onOpen, onTour }: { onOpen: (id: string) => void; onTour: () => void }) {
  return (
    <section id="top" aria-labelledby="landing-title" className="relative bg-shell px-2 pb-6 pt-2 text-shell-ink md:px-3">
      <div className="hero-card relative isolate overflow-hidden rounded-[28px] border border-white/[0.07]">
        {/* Dotted clusters and hairlines: texture only. */}
        <div aria-hidden className="dots pointer-events-none absolute -left-10 top-24 h-64 w-72 opacity-70" />
        <div aria-hidden className="dots pointer-events-none absolute -right-8 top-56 h-72 w-80 opacity-60" />
        <div aria-hidden className="fade-line pointer-events-none absolute inset-x-0 top-[210px] opacity-60 md:top-[260px]" />

        <div className="relative mx-auto max-w-5xl px-5 pt-28 text-center md:pt-36">
          <p className="btn-glass mx-auto inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-shell-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-glow shadow-[0_0_8px_#1FA0FF]" aria-hidden />
            Concept prototype · sample data
          </p>
          <h1 id="landing-title" className="shell-title mx-auto mt-6 max-w-4xl text-[2.6rem] sm:text-6xl lg:text-[4.5rem]">
            <span className="block text-shell-ink">One commerce platform.</span>
            <span className="block text-shell-muted">Infinite product identities.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-shell-muted text-pretty md:text-lg">
            A pair of socks and a carbon gravel bike shouldn’t share a template. Product DNA reads each product’s data and
            composes the page it deserves: layout, type, colour, motion and tools.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onTour} className="btn-glow flex min-h-12 items-center gap-2 rounded-full px-6 font-medium">
              <Play className="h-4 w-4" aria-hidden /> Watch it transform
            </button>
            <a href="#discover" className="btn-glass flex min-h-12 items-center gap-2 rounded-full px-6 font-medium">
              Browse products <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
          </div>
          <p className="mx-auto mt-6 max-w-lg text-xs text-shell-muted">
            Concept prototype, not an official Decathlon site. Product data, prices and ratings are sample placeholders.
          </p>
        </div>

        <div className="relative mx-auto mt-14 max-w-3xl px-4 md:mt-16">
          <Specimen onOpen={onOpen} />
        </div>
      </div>

      <Orb />
    </section>
  )
}

/** A live miniature of the stage, cycling identities, cropped by the hero card. Pausable (WCAG 2.2.2). */
function Specimen({ onOpen }: { onOpen: (id: string) => void }) {
  const reduced = useReducedMotion()
  const [i, setI] = useState(1)
  const [playing, setPlaying] = useState(!reduced)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setI((n) => (n + 1) % compositions.length), 2800)
    return () => clearInterval(t)
  }, [playing])
  const c = compositions[i]
  return (
    <div className="dna-stage relative h-[340px] overflow-hidden rounded-t-[22px] border border-b-0 border-white/20 shadow-[0_-10px_60px_-10px_rgba(31,160,255,.55)] md:h-[320px]"
      style={themeToVars(c.theme) as React.CSSProperties}>
      <div className="flex items-center justify-between gap-3 border-b border-dna-line px-3 py-1 text-xs md:px-4">
        <div className="flex items-center" role="tablist" aria-label="Specimen identities">
          {compositions.map((x, k) => (
            <button key={x.product.id} type="button" role="tab" aria-selected={k === i} aria-label={x.product.name} onClick={() => { setI(k); setPlaying(false) }}
              className="grid h-11 w-7 place-items-center">
              <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${k === i ? 'w-5 bg-dna-accent' : 'w-1.5 bg-dna-line'}`} />
            </button>
          ))}
        </div>
        <span className="dna-data hidden text-dna-muted sm:inline">{c.archetype.label}</span>
        <div className="flex items-center gap-2">
          <span className="hidden h-3 w-14 text-dna-ink sm:block"><Fingerprint dna={c.dna} className="h-full w-full" /></span>
          <button type="button" onClick={() => setPlaying((v) => !v)} className="flex min-h-11 items-center gap-1.5 rounded-full px-2 text-dna-muted hover:text-dna-ink">
            {playing ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.button key={c.product.id} type="button" onClick={() => onOpen(c.product.id)} className="grid w-full gap-5 p-5 text-left md:grid-cols-[1fr_1.2fr] md:items-center md:p-8"
          aria-label={`Open ${c.product.name}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(6px)' }} transition={{ duration: 0.35 }}>
          <div>
            <p className="text-sm text-dna-muted">{c.product.brand} · {c.kicker}</p>
            <p className="dna-display mt-2 text-4xl md:text-5xl">{c.product.name}</p>
            <div className="mt-4 flex items-center gap-4">
              <span className="dna-data text-lg">{money(c.product.price.amount)}</span>
              <span className="rounded-dna-sm bg-dna-accent px-4 py-2 text-sm font-semibold text-dna-accent-ink">View product</span>
            </div>
          </div>
          <div className={`aspect-[16/10] w-full ${c.archetype.id === 'engineered' ? 'blueprint-grid' : ''} rounded-dna`}>
            <ProductArt product={c.product} reduced={!!reduced} className="h-full w-full" />
          </div>
        </motion.button>
      </AnimatePresence>
    </div>
  )
}

const TRAIT_SHORT: Record<string, string> = {
  technicality: 'Technicality', investment: 'Investment', performance: 'Performance',
  comfort: 'Comfort', exposure: 'Exposure', configurability: 'Configurability',
}

/** The engine as an object: six traits orbiting the mark. */
function Orb() {
  return (
    <div className="mx-auto grid max-w-7xl items-center gap-12 overflow-hidden px-5 py-20 md:px-10 md:py-28 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <p className="shell-title text-[1.75rem] leading-[1.2] sm:text-4xl lg:text-[2.6rem]">
          <span className="text-shell-ink">Every product carries a DNA: six traits read from its own data.</span>{' '}
          <span className="text-shell-muted">The page is composed from them, so a sock and a carbon bike never share a template.</span>
        </p>
        <div className="mt-12 grid max-w-lg gap-8 sm:grid-cols-2">
          <div>
            <div className="fade-line mb-4 !bg-[linear-gradient(90deg,rgb(255_255_255/.3),transparent)]" aria-hidden />
            <p className="text-sm font-medium text-shell-ink">Data in</p>
            <p className="mt-2 text-sm leading-relaxed text-shell-muted">Specs, price, use, audience and variants. No hand-tagging per product.</p>
          </div>
          <div>
            <div className="fade-line mb-4 !bg-[linear-gradient(90deg,rgb(255_255_255/.3),transparent)]" aria-hidden />
            <p className="text-sm font-medium text-shell-ink">Interface out</p>
            <p className="mt-2 text-sm leading-relaxed text-shell-muted">Layout, typography, colour, motion and the tools that product needs.</p>
          </div>
        </div>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-[440px]" aria-hidden>
        <div className="orb-ring absolute inset-0" />
        <div className="orb-ring absolute inset-[14%]" />
        <div className="orb-core absolute inset-[30%]" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="rounded-[22px] p-3 shadow-[0_0_48px_rgba(31,160,255,.6)]">
            <Mark className="h-16 w-16 md:h-20 md:w-20" />
          </div>
        </div>
        {TRAIT_ORDER.map((k, n) => {
          const a = (n / TRAIT_ORDER.length) * Math.PI * 2 - Math.PI / 2
          return (
            <span key={k} className="btn-glass absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] text-shell-muted sm:text-xs"
              style={{ left: `${50 + Math.cos(a) * 36}%`, top: `${50 + Math.sin(a) * 36}%` }}>
              {TRAIT_SHORT[k]}
            </span>
          )
        })}
      </div>
    </div>
  )
}
