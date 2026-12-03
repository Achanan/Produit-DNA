import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Minus, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useCart } from '../state/cart'
import { money } from '../lib/format'

export function CartDrawer() {
  const cart = useCart()
  const reduced = useReducedMotion()
  const panel = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState(false)

  useEffect(() => {
    if (!cart.open) return
    const prev = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cart.setOpen(false)
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
      setPlaced(false)
    }
  }, [cart.open]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {cart.open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)} />
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby="cart-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-shell-line bg-[#121418] text-shell-ink shadow-2xl"
            initial={reduced ? { opacity: 0 } : { x: '100%' }} animate={reduced ? { opacity: 1 } : { x: 0 }} exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 38 }}>
            <div className="flex items-center justify-between border-b border-shell-line px-5 py-4">
              <h2 id="cart-title" className="text-lg font-semibold">Your cart ({cart.count})</h2>
              <button type="button" onClick={() => cart.setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close cart">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {placed ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center" role="status">
                <span className="grid h-14 w-14 place-items-center rounded-full btn-glow"><Check aria-hidden /></span>
                <p className="text-xl font-semibold">Order simulated</p>
                <p className="text-shell-muted">This is a frontend concept. No payment was taken and no order was sent.</p>
              </div>
            ) : cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                <p className="text-lg font-semibold">Your cart is empty</p>
                <p className="text-shell-muted">Add something from a product page.</p>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-shell-line overflow-y-auto px-5">
                <AnimatePresence initial={false}>
                  {cart.lines.map((l) => (
                    <motion.li key={l.key} layout={!reduced} exit={{ opacity: 0, x: 40 }} className="flex gap-4 py-4">
                      <span className="mt-1 h-12 w-12 shrink-0 rounded-xl border border-shell-line" style={{ background: l.swatch ?? '#2A2E35' }} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{l.name}</p>
                        {l.variantLabel && <p className="text-sm text-shell-muted">{l.variantLabel}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-shell-line" role="group" aria-label={`Quantity of ${l.name}`}>
                            <button type="button" className="grid h-11 w-10 place-items-center" aria-label="Decrease" onClick={() => cart.setQty(l.key, l.qty - 1)}><Minus className="h-4 w-4" aria-hidden /></button>
                            <span className="w-6 text-center font-mono text-sm">{l.qty}</span>
                            <button type="button" className="grid h-11 w-10 place-items-center" aria-label="Increase" onClick={() => cart.setQty(l.key, l.qty + 1)}><Plus className="h-4 w-4" aria-hidden /></button>
                          </div>
                          <span className="font-mono">{money(l.unitPrice * l.qty)}</span>
                        </div>
                      </div>
                      <button type="button" className="grid h-11 w-11 place-items-center self-start rounded-full text-shell-muted hover:text-shell-ink" aria-label={`Remove ${l.name}`} onClick={() => cart.remove(l.key)}>
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            {!placed && cart.lines.length > 0 && (
              <div className="border-t border-shell-line p-5">
                <div className="flex justify-between text-lg"><span>Subtotal</span><span className="font-mono font-semibold">{money(cart.subtotal)}</span></div>
                <p className="mt-1 text-sm text-shell-muted">Delivery calculated at checkout.</p>
                <button type="button" onClick={() => { setPlaced(true); cart.clear() }} className="btn-glow mt-4 min-h-12 w-full rounded-full font-medium">
                  Checkout (simulated)
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function AddedToast() {
  const cart = useCart()
  const reduced = useReducedMotion()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-[55] flex justify-center px-4 md:justify-end md:px-10">
      <AnimatePresence>
        {cart.lastAdded && !cart.open && (
          <motion.div key={cart.lastAdded.key + cart.count} initial={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-[#16191E]/95 p-3 pl-4 text-white shadow-[0_20px_40px_-12px_rgba(0,0,0,.7)] backdrop-blur-md">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full btn-glow"><Check className="h-4 w-4" aria-hidden /></span>
            <p className="min-w-0 flex-1 text-sm"><span className="block truncate font-semibold">Added: {cart.lastAdded.name}</span><span className="block truncate text-white/70">{cart.lastAdded.variantLabel}</span></p>
            <button type="button" onClick={() => cart.setOpen(true)} className="min-h-11 rounded-full bg-white px-4 text-sm font-medium text-[#0C0D10]">View cart</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
