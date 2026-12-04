import { Minus, Plus, ShoppingBag, Truck, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { forwardRef, useEffect, useState } from 'react'
import { money } from '../lib/format'
import { noGeometry } from '../lib/sizing'
import { radio } from '../lib/arrows'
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
  const noFrame = p.details?.kind === 'bike' && !!sel.sizeId && !p.details.geometry.some((g) => g.size === sel.sizeId)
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
          <p className="sr-only">Prix</p>
          <p className={`text-3xl font-medium ${eng ? 'dna-data' : ''}`} aria-live="polite">
            {money(price * sel.qty)}
          </p>
          {p.price.compareAt && <p className="text-sm text-dna-muted">Prix initial <s>{money(p.price.compareAt)}</s></p>}
          {pack && pack.qty > 1 && <p className="text-sm text-dna-muted">{money(pack.price / pack.qty)} la paire</p>}
        </div>
        {p.price.compareAt && (
          <span className="text-sm text-dna-muted">
            −{Math.round((1 - p.price.amount / p.price.compareAt) * 100)}%
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-6">
        {p.variants.colors && p.variants.colors.length > 1 && (
          <Swatches name={p.id} colors={p.variants.colors} value={sel.colorId} onChange={(id) => setSel({ colorId: id })} />
        )}

        {p.variants.packs && p.variants.packs.length > 1 && (
          <fieldset>
            <legend className="mb-3 text-sm text-dna-muted">Lot</legend>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Choix du lot">
              {p.variants.packs.map((x) => {
                const on = x.id === sel.packId
                const per = x.price / x.qty
                const base = p.variants.packs![0].price / p.variants.packs![0].qty
                const save = Math.round((1 - per / base) * 100)
                return (
                  <button key={x.id} {...radio(p.variants.packs!.map((k) => k.id), sel.packId, x.id)} onClick={() => setSel({ packId: x.id })}
                    className={`relative min-h-16 rounded-dna-sm border px-2 py-3 text-center transition-colors duration-200 ${on ? 'border-dna-ink bg-dna-ink text-dna-bg' : 'border-dna-line hover:border-dna-ink'}`}>
                    <span className="block text-lg font-medium leading-none">{x.qty} paires</span>
                    <span className={`mt-1 block text-xs ${on ? 'opacity-80' : 'text-dna-muted'}`}>{save > 0 ? `−${save} %` : money(x.price)}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        {p.variants.sizes && (
          <SizeGrid name={p.id} sizes={p.variants.sizes} value={sel.sizeId} data={eng} invalid={invalid && !sel.sizeId}
            label={eng ? 'Taille de cadre' : 'Taille'}
            onChange={(id) => { setSel({ sizeId: id }); setInvalid(false) }} />
        )}
        <div role="status" className={noFrame ? '-mt-3 text-sm' : 'sr-only'}>
          {noFrame && <p>{noGeometry(sel.sizeId!)} Vous pouvez quand même la choisir pour l'achat de démonstration.</p>}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center rounded-dna-sm border border-dna-line" role="group" aria-label="Quantité">
            <button type="button" className="grid h-12 w-11 place-items-center disabled:opacity-40" aria-label="Diminuer la quantité" disabled={sel.qty <= 1} onClick={() => setSel({ qty: sel.qty - 1 })}>
              <Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </button>
            <span className="dna-data w-6 text-center" aria-live="polite" aria-label={`Quantité ${sel.qty}`}>{sel.qty}</span>
            <button type="button" className="grid h-12 w-11 place-items-center disabled:opacity-40" aria-label="Augmenter la quantité" disabled={sel.qty >= 9} onClick={() => setSel({ qty: sel.qty + 1 })}>
              <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <motion.button type="button" onClick={add} whileTap={reduced ? undefined : { scale: 0.97 }}
            className={`flex min-h-12 flex-1 items-center whitespace-nowrap justify-center gap-2 rounded-dna-sm bg-dna-accent px-5 font-medium text-dna-accent-ink transition-opacity duration-150 hover:opacity-90 `}>
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            Ajouter au panier
          </motion.button>
        </div>
        <AnimatePresence>
          {invalid && !sel.sizeId && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="-mt-3 text-sm text-danger" role="alert">
              Choisissez une taille ci-dessus pour ajouter l'article.
            </motion.p>
          )}
        </AnimatePresence>
        <ul className="grid gap-2 border-t border-dna-line pt-4 text-sm text-dna-muted">
          <li className="flex items-center gap-2"><Truck className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Livraison et retrait au moment de payer</li>
          <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Démonstration : aucune vraie commande</li>
        </ul>
      </div>
    </div>
  )
})
