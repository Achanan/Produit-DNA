import { Minus, Plus, ShoppingBag, Truck, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { forwardRef, useEffect, useState } from 'react'
import { money } from '../lib/format'
import { missing, toLine, unitPrice } from '../lib/purchase'
import { useCart } from '../state/cart'
import { useStage } from '../state/stage'
import { SizeGrid, Swatches } from './controls'

/**
 * One purchase component for every product. It renders only the variant
 * dimensions present in the data, and adapts its vocabulary to the archetype.
 */
export const BuyPanel = forwardRef<HTMLDivElement>(function BuyPanel(_, ref) {
  const { c, sel, setSel, nudge, reduced } = useStage()
  const p = c.product
  const cart = useCart()
  const [invalid, setInvalid] = useState(false)
  const eng = c.archetype.id === 'engineered'
  const price = unitPrice(p, sel)
  const pack = p.variants.packs?.find((x) => x.id === sel.packId)

  useEffect(() => {
    if (nudge) setInvalid(!!missing(p, sel))
  }, [nudge]) // eslint-disable-line react-hooks/exhaustive-deps

  const add = () => {
    if (missing(p, sel)) {
      setInvalid(true)
      return
    }
    cart.add(toLine(p, sel))
  }

  return (
    <div ref={ref} id="buy" className="rounded-dna border border-dna-line bg-dna-surface p-5 md:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="sr-only">Price</p>
          <p className={`text-3xl font-semibold ${eng ? 'dna-data' : ''}`} aria-live="polite">
            {money(price * sel.qty)}
          </p>
          {p.price.compareAt && <p className="text-sm text-dna-muted line-through">{money(p.price.compareAt)}</p>}
          {pack && pack.qty > 1 && <p className="text-sm text-dna-muted">{money(pack.price / pack.qty)} per pair</p>}
        </div>
        {p.price.compareAt && (
          <span className="rounded-full bg-dna-accent px-3 py-1 text-xs font-semibold text-dna-accent-ink">
            −{Math.round((1 - p.price.amount / p.price.compareAt) * 100)}%
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-6">
        {p.variants.builds && p.variants.builds.length > 1 && (
          <fieldset>
            <legend className="mb-3 text-sm text-dna-muted">Build</legend>
            <div className="grid gap-2" role="radiogroup" aria-label="Build">
              {p.variants.builds.map((b) => {
                const on = b.id === sel.buildId
                return (
                  <button key={b.id} type="button" role="radio" aria-checked={on} onClick={() => setSel({ buildId: b.id })}
                    className={`flex items-center justify-between gap-3 rounded-dna-sm border px-4 py-3 text-left transition-colors duration-200 ${on ? 'border-dna-accent bg-dna-bg' : 'border-dna-line hover:border-dna-muted'}`}>
                    <span>
                      <span className={`block font-semibold ${eng ? 'dna-data text-sm' : ''}`}>{b.name}</span>
                      <span className="block text-sm text-dna-muted">{b.summary}</span>
                    </span>
                    <span className="dna-data shrink-0 text-sm">{money(b.price)}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        {p.variants.colors && p.variants.colors.length > 1 && (
          <Swatches name={p.id} colors={p.variants.colors} value={sel.colorId} onChange={(id) => setSel({ colorId: id })} />
        )}

        {p.variants.packs && p.variants.packs.length > 1 && (
          <fieldset>
            <legend className="mb-3 text-sm text-dna-muted">Pack</legend>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Pack size">
              {p.variants.packs.map((x) => {
                const on = x.id === sel.packId
                const per = x.price / x.qty
                const base = p.variants.packs![0].price / p.variants.packs![0].qty
                const save = Math.round((1 - per / base) * 100)
                return (
                  <button key={x.id} type="button" role="radio" aria-checked={on} onClick={() => setSel({ packId: x.id })}
                    className={`relative min-h-16 rounded-dna-sm border px-2 py-3 text-center transition-colors duration-200 ${on ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line hover:border-dna-ink'}`}>
                    <span className="block text-lg font-semibold leading-none">×{x.qty}</span>
                    <span className={`mt-1 block text-xs ${on ? 'opacity-80' : 'text-dna-muted'}`}>{save > 0 ? `save ${save}%` : 'single'}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        {p.variants.sizes && (
          <SizeGrid name={p.id} sizes={p.variants.sizes} value={sel.sizeId} data={eng} invalid={invalid && !sel.sizeId}
            label={eng ? 'Frame size' : 'Size'}
            onChange={(id) => { setSel({ sizeId: id }); setInvalid(false) }} />
        )}

        <div className="flex gap-3">
          <div className="flex items-center rounded-dna-sm border border-dna-line" role="group" aria-label="Quantity">
            <button type="button" className="grid h-12 w-11 place-items-center disabled:opacity-40" aria-label="Decrease quantity" disabled={sel.qty <= 1} onClick={() => setSel({ qty: sel.qty - 1 })}>
              <Minus className="h-4 w-4" aria-hidden />
            </button>
            <span className="dna-data w-6 text-center" aria-live="polite" aria-label={`Quantity ${sel.qty}`}>{sel.qty}</span>
            <button type="button" className="grid h-12 w-11 place-items-center disabled:opacity-40" aria-label="Increase quantity" disabled={sel.qty >= 9} onClick={() => setSel({ qty: sel.qty + 1 })}>
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <motion.button type="button" onClick={add} whileTap={reduced ? undefined : { scale: 0.97 }}
            className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-dna-sm bg-dna-accent px-5 font-semibold text-dna-accent-ink transition-[filter] duration-200 hover:brightness-110 ${eng ? 'dna-data text-sm' : ''}`}>
            <ShoppingBag className="h-5 w-5" aria-hidden />
            Add to cart
          </motion.button>
        </div>
        <AnimatePresence>
          {invalid && !sel.sizeId && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="-mt-3 text-sm text-[#B42318]" role="alert">
              Pick a size above — nothing is added until you do.
            </motion.p>
          )}
        </AnimatePresence>
        <ul className="grid gap-2 border-t border-dna-line pt-4 text-sm text-dna-muted">
          <li className="flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden /> Delivery and collection options at checkout</li>
          <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4" aria-hidden /> Demo storefront — no real order is placed</li>
        </ul>
      </div>
    </div>
  )
})
