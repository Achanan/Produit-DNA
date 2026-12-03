import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { compositionById, compositions } from '../data/compositions'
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
import { Sweep, type SweepPhase } from './Sweep'

interface Props {
  productId: string
  onPick: (id: string) => void
}

export function Stage({ productId, onPick }: Props) {
  const { prefs, dark } = usePrefs()
  const reducedMotion = useReducedMotion()
  const reduced = !!reducedMotion || prefs.calm
  const rootRef = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<Composition>(() => compositionById(productId) ?? compositions[0])
  const [sweep, setSweep] = useState<{ from: Composition; to: Composition; phase: SweepPhase } | null>(null)
  const target = useRef(productId)
  const [selections, setSelections] = useState<Record<string, Selection>>({})
  const [nudge, setNudge] = useState(0)

  // Orchestrate the transformation when the routed product changes.
  useEffect(() => {
    target.current = productId
    const next = compositionById(productId)
    if (!next || next.product.id === shown.product.id) return
    if (reduced) {
      setShown(next)
      return
    }
    setSweep((s) => (s ? { ...s, to: next } : { from: shown, to: next, phase: 'cover' }))
  }, [productId]) // eslint-disable-line react-hooks/exhaustive-deps

  const onSweepDone = useCallback((phase: SweepPhase) => {
    if (phase === 'cover') {
      const next = compositionById(target.current)!
      setShown(next)
      // Jump to the top of the stage while it is hidden by the band.
      const top = rootRef.current ? rootRef.current.getBoundingClientRect().top + window.scrollY - 64 : 0
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' as ScrollBehavior })
      setSweep((s) => (s ? { ...s, to: next, phase: 'reveal' } : s))
    } else {
      setSweep(null)
    }
  }, [])

  const p = shown.product
  const sel = selections[p.id] ?? defaultSelection(p)
  const setSel = useCallback((patch: Partial<Selection>) => {
    setSelections((all) => ({ ...all, [p.id]: { ...(all[p.id] ?? defaultSelection(p)), ...patch } }))
  }, [p])

  // Sticky buy bar appears when the in-hero buy panel scrolls away.
  const buyRef = useRef<HTMLDivElement>(null)
  const [buyVisible, setBuyVisible] = useState(true)
  const [stageVisible, setStageVisible] = useState(false)
  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBuyVisible(e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [shown])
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
      <div onKeyDown={onArrowKeys} ref={rootRef} id="experience" className="dna-stage relative min-h-screen scroll-mt-16" style={{ ...vars, colorScheme: theme.scheme }} data-archetype={shown.archetype.id}>
        <Dock items={compositions} current={productId} onPick={onPick} />
        <ComfortPanel product={p} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.main key={p.id} id="product" className="overflow-x-clip" aria-label={`${p.name} — présentation ${shown.archetype.label}`} exit={reduced ? { opacity: 0 } : { opacity: 0 }} transition={{ duration: 0.22 }}>
            {/* Each keyed view carries its own context snapshot, so outgoing modules keep reading their own product while they exit. */}
            <StageContext.Provider value={ctx}>
              <Hero ref={buyRef} />
              {!prefs.calm && <MuseumLabel />}
              <Suspense fallback={<div className="min-h-[60vh]" />}>
                {arrange(shown.modules, prefs.level, prefs.calm).map((id) => {
                  const M = MODULES[id]
                  return M ? <M key={id} /> : null
                })}
              </Suspense>
              {!prefs.calm && <Readout />}
            </StageContext.Provider>
          </motion.main>
        </AnimatePresence>
        <BuyBar show={!buyVisible && stageVisible && !sweep} />
      </div>
      <AnimatePresence>{sweep && <Sweep key="sweep" from={sweep.from} to={sweep.to} phase={sweep.phase} onDone={onSweepDone} />}</AnimatePresence>
      <p className="sr-only" aria-live="polite">{`Produit affiché : ${p.name}. Présentation ${shown.archetype.label}.`}</p>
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
          className="fixed inset-x-0 bottom-0 z-30 border-t border-dna-line bg-dna-surface pb-[env(safe-area-inset-bottom)]"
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

