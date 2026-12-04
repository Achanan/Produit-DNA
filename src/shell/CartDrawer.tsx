import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Minus, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useCart, type CartLine } from '../state/cart'
import { Checkout, Ticket, type Order } from './Checkout'
import { ConfirmRemove } from './ConfirmRemove'
import { Photo } from '../modules/photos'
import { money } from '../lib/format'

export function CartDrawer() {
  const cart = useCart()
  const reduced = useReducedMotion()
  const panel = useRef<HTMLDivElement>(null)
  const [paying, setPaying] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [asked, setAsked] = useState<CartLine | null>(null)

  useEffect(() => {
    if (!cart.open) return
    const prev = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      // The confirmation popup handles its own keys.
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') cart.setOpen(false)
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]')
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
      setPaying(false)
      setOrder(null)
      setAsked(null)
    }
  }, [cart.open]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {cart.open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)} />
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby="cart-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-shell-line bg-shell-raised text-shell-ink shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            initial={reduced ? { opacity: 0 } : { x: '100%' }} animate={reduced ? { opacity: 1 } : { x: 0 }} exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between border-b border-shell-line px-5 py-4">
              <h2 id="cart-title" className="text-lg font-medium">{order ? 'Votre ticket' : `Votre panier (${cart.count})`}</h2>
              <button type="button" onClick={() => cart.setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-shell-ink/10" aria-label="Fermer le panier">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {order ? (
              <Ticket order={order} onClose={() => cart.setOpen(false)} />
            ) : paying && cart.lines.length > 0 ? (
              <Checkout lines={cart.lines} total={cart.subtotal} onBack={() => setPaying(false)}
                // At once: the ticket must be there before the cart empties.
                onDone={(o) => flushSync(() => { setOrder(o); setPaying(false) })} />
            ) : cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                <p className="text-lg font-medium">Votre panier est vide</p>
                {paying && <p role="status" className="text-shell-muted">Il a été vidé dans un autre onglet. Aucune commande n'a été passée ici.</p>}
                <p className="text-shell-muted">Ajoutez un article depuis sa page.</p>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-shell-line overflow-y-auto px-5">
                <AnimatePresence initial={false}>
                  {cart.lines.map((l) => (
                    <motion.li key={l.key} layout={!reduced} exit={{ opacity: 0, x: 40 }} className="flex gap-4 py-4">
                      <span className="mt-1 h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-shell-line bg-[#F4F4F4]"><Photo src={l.photo} alt="" small className="h-full w-full object-cover" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{l.name}</p>
                        {l.variantLabel && <p className="text-sm text-shell-muted">{l.variantLabel}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-shell-line" role="group" aria-label={`Quantité : ${l.name}`}>
                            <button type="button" className="grid h-11 w-10 place-items-center" aria-label="Diminuer" onClick={() => (l.qty > 1 ? cart.step(l.key, -1) : setAsked(l))}><Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden /></button>
                            <span className="w-6 text-center font-mono text-sm">{l.qty}</span>
                            <button type="button" className="grid h-11 w-10 place-items-center" aria-label="Augmenter" onClick={() => cart.step(l.key, 1)}><Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden /></button>
                          </div>
                          <span className="font-mono">{money(l.unitPrice * l.qty)}</span>
                        </div>
                      </div>
                      <button type="button" className="grid h-11 w-11 place-items-center self-start rounded-full text-shell-muted hover:text-shell-ink" aria-label={`Retirer ${l.name}`} onClick={() => setAsked(l)}>
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            {!order && !paying && cart.lines.length > 0 && (
              <div className="border-t border-shell-line p-5">
                <div className="flex justify-between text-lg"><span>Sous-total</span><span className="font-mono font-medium">{money(cart.subtotal)}</span></div>
                <p className="mt-1 text-sm text-shell-muted">Livraison à choisir à l'étape suivante.</p>
                <button type="button" onClick={() => setPaying(true)} className="btn-solid mt-4 min-h-12 w-full font-medium">
                  Commander (simulation)
                </button>
              </div>
            )}
          </motion.div>
          {asked && <ConfirmRemove line={asked} onCancel={() => setAsked(null)} onConfirm={() => {
            cart.remove(asked.key)
            setAsked(null)
            requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('button')?.focus())
          }} />}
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
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-shell-line bg-shell-raised p-3 pl-4 text-shell-ink shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F4F4F4]"><Photo src={cart.lastAdded.photo} alt="" small className="h-full w-full object-cover" /></span>
            <p className="min-w-0 flex-1 text-sm"><span className="block truncate font-medium">Ajouté : {cart.lastAdded.name}</span><span className="block truncate text-shell-muted">{cart.lastAdded.variantLabel}</span></p>
            <button type="button" onClick={() => cart.setOpen(true)} className="btn-solid min-h-11 px-4 text-sm font-medium">Voir le panier</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
