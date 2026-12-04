import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { compositions } from '../data/compositions'
import type { Composition } from '../engine/compose'
import { moduleVariants } from '../engine/motion'
import { themeFor, themeToVars } from '../engine/theme'
import { MODULES } from '../modules/registry'
import { Hero } from '../modules/Hero'
import { StageContext, useStage, type Selection, type StageCtx } from '../state/stage'
import { defaultSelection, missing, toLine, unitPrice } from '../lib/purchase'
import { money } from '../lib/format'
import { useCart } from '../state/cart'
import { usePrefs } from '../state/prefs'
import { arrange } from '../engine/personalize'
import { onArrowKeys } from '../lib/arrows'
import { MuseumLabel } from '../modules/smart'
import { ComfortPanel } from './ComfortPanel'
import { Dock } from './Dock'
import { Readout } from './Readout'

const BACKDROPS = {
  socks: lazy(() => import('../categories/socks/SockBackdrop')),
  tent: lazy(() => import('../categories/tent/TentBackdrop')),
  bike: lazy(() => import('../categories/bike/BikeBackdrop')),
}

/** One product page: the composition decides layout, theme and modules. */
export function Stage({ c: shown }: { c: Composition }) {
  const { prefs, dark } = usePrefs()
  const reducedMotion = useReducedMotion()
  const reduced = !!reducedMotion || prefs.calm
  const rootRef = useRef<HTMLDivElement>(null)
  const [sel, setSelection] = useState(() => defaultSelection(shown.product))
  const [nudge, setNudge] = useState(0)

  const p = shown.product
  const Backdrop = p.details && BACKDROPS[p.details.kind]
  const setSel = useCallback((patch: Partial<Selection>) => setSelection((s) => ({ ...s, ...patch })), [])

  // Sticky buy bar appears when the in-hero buy panel scrolls away.
  const buyRef = useRef<HTMLDivElement>(null)
  const [buyVisible, setBuyVisible] = useState(true)
  const [stageVisible, setStageVisible] = useState(false)
  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBuyVisible(e.isIntersecting || e.boundingClientRect.top > 0), { rootMargin: '-64px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStageVisible(e.isIntersecting), { threshold: 0, rootMargin: '0px 0px -50% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const requestBuy = useCallback(() => {
    buyRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    setNudge((n) => n + 1)
  }, [reduced])

  const item = useMemo(() => moduleVariants(shown.motion, reduced), [shown, reduced])
  const ctx: StageCtx = { c: shown, sel, setSel, reduced, item, nudge, requestBuy }
  const theme = themeFor(shown.theme, dark)
  const vars = themeToVars(theme) as React.CSSProperties

  return (
    <StageContext.Provider value={ctx}>
      <div onKeyDown={onArrowKeys} ref={rootRef} id="experience" className="dna-stage relative min-h-screen pt-16" style={{ ...vars, colorScheme: theme.scheme }} data-archetype={shown.archetype.id}>
        {Backdrop && !prefs.calm && <Suspense><Backdrop still={reduced} /></Suspense>}
        <Dock others={compositions.filter((c) => c !== shown)} modules={arrange(shown.modules, prefs.level, prefs.calm)} />
        <ComfortPanel product={p} />
        <main id="product" className="relative scroll-mt-32 overflow-x-clip" aria-label={`${p.name} — présentation ${shown.archetype.label}`}>
          <Hero ref={buyRef} />
          {!prefs.calm && <MuseumLabel />}
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            {arrange(shown.modules, prefs.level, prefs.calm).map((id) => {
              const M = MODULES[id]
              return M ? <M key={id} /> : null
            })}
          </Suspense>
          {!prefs.calm && <Readout />}
        </main>
        <BuyBar show={!buyVisible && stageVisible} />
      </div>
    </StageContext.Provider>
  )
}

function BuyBar({ show }: { show: boolean }) {
  const { c, sel, requestBuy, reduced } = useStage()
  const cart = useCart()
  const p = c.product
  const add = () => (missing(p, sel) ? requestBuy() : cart.add(toLine(p, sel)))
  const size = p.variants.sizes?.find((s) => s.id === sel.sizeId)
  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          aria-label="Achat rapide"
          initial={reduced ? { opacity: 0 } : { y: 90 }} animate={reduced ? { opacity: 1 } : { y: 0 }} exit={reduced ? { opacity: 0 } : { y: 90 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="buy-bar fixed inset-x-0 bottom-0 z-30 border-t border-dna-line bg-dna-surface pb-[env(safe-area-inset-bottom)]"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-10">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{p.name}</p>
              <p className="dna-data truncate text-xs text-dna-muted">{money(unitPrice(p, sel) * sel.qty)}{size ? ` · ${size.label}` : p.variants.sizes ? ' · choisir une taille' : ''}</p>
            </div>
            <button type="button" onClick={add} className="flex min-h-12 items-center gap-2 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink">
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} aria-hidden />{missing(p, sel) ? 'Choisir une taille' : 'Ajouter au panier' }
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

