import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { money } from '../lib/format'
import { useCart, type CartLine } from '../state/cart'
import { signature } from '../state/cartStore'

const DELIVERY = [
  { id: 'store', label: 'Retrait en magasin', note: 'Vous venez chercher votre commande' },
  { id: 'home', label: 'Livraison à domicile', note: 'Votre commande vient à vous' },
]
const PAYMENT = [
  { id: 'card', label: 'Carte bancaire', note: 'Aucun numéro demandé' },
  { id: 'desk', label: 'En magasin', note: 'Vous payez à la caisse' },
]

/** Paying at the counter needs a visit to the store. */
const accepts = (delivery: string, payment: string) => payment !== 'desk' || delivery === 'store'

export interface Order { number: string; lines: CartLine[]; total: number; delivery: string; payment: string }

function Choice({ legend, name, options, value, onChange, disabled, off = {} }: { legend: string; name: string; options: typeof DELIVERY; value: string; onChange: (id: string) => void; disabled: boolean; /** options that cannot be chosen, with the reason */ off?: Record<string, string> }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-3 font-medium">{legend}</legend>
      <div className="grid gap-2">
        {options.map((o) => (
          <label key={o.id} className="flex min-h-16 cursor-pointer items-center gap-4 rounded-xl border border-shell-line px-4 has-disabled:cursor-not-allowed has-checked:border-shell-ink has-checked:ring-1 has-checked:ring-shell-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name={name} value={o.id} checked={value === o.id} disabled={o.id in off} onChange={() => onChange(o.id)} className="h-5 w-5 accent-[var(--color-shell-ink)]" />
            <span><span className={`block ${o.id in off ? 'text-shell-muted' : ''}`}>{o.label}</span><span className="block text-sm text-shell-muted">{off[o.id] ?? o.note}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Simulated checkout: it asks for choices only, never for personal or bank details. */
export function Checkout({ lines, total, onBack, onDone }: { lines: CartLine[]; total: number; onBack: () => void; onDone: (o: Order) => void }) {
  const [delivery, setDelivery] = useState('store')
  const [payment, setPayment] = useState('card')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const { place } = useCart()
  const timer = useRef(0)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus(); return () => clearTimeout(timer.current) }, [])

  // This panel covers the page, so a change seen here comes from another tab: stop and ask again.
  const changed = () => {
    clearTimeout(timer.current)
    setBusy(false)
    setProblem('Votre panier a changé dans un autre onglet. Vérifiez le nouveau total avant de payer.')
  }
  const now = signature(lines)
  const seen = useRef(now)
  useEffect(() => {
    if (seen.current === now) return
    seen.current = now
    changed()
  }, [now])

  const chooseDelivery = (id: string) => {
    setDelivery(id)
    setProblem('')
    if (!accepts(id, payment)) setPayment('card')
  }
  const pay = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!accepts(delivery, payment)) {
      setPayment('card')
      setProblem('Le paiement en magasin est possible seulement avec le retrait en magasin. Nous avons choisi la carte bancaire : vérifiez, puis validez.')
      return
    }
    setProblem('')
    setBusy(true)
    timer.current = window.setTimeout(async () => {
      const ok = await place(lines, () => onDone({
        number: `DEMO-${String(Math.floor(Math.random() * 9000) + 1000)}`, lines, total,
        delivery: DELIVERY.find((d) => d.id === delivery)!.label, payment: PAYMENT.find((d) => d.id === payment)!.label,
      }))
      if (!ok) changed()
    }, 1500)
  }
  return (
    <form onSubmit={pay} className="flex min-h-0 flex-1 flex-col">
      <div className="grid flex-1 content-start gap-7 overflow-y-auto p-5">
        <h3 ref={title} tabIndex={-1} className="text-xl font-medium outline-none">Finaliser la commande</h3>
        <Choice legend="1. Livraison" name="delivery" options={DELIVERY} value={delivery} onChange={chooseDelivery} disabled={busy} />
        <Choice legend="2. Paiement" name="payment" options={PAYMENT} value={payment} onChange={setPayment} disabled={busy}
          off={accepts(delivery, 'desk') ? {} : { desk: 'Seulement avec le retrait en magasin' }} />
      </div>
      <div className="border-t border-shell-line p-5">
        {problem && <p role="alert" className="mb-3 border-l-4 border-danger pl-3 text-sm">{problem}</p>}
        <div className="flex justify-between text-lg"><span>Total</span><span className="font-mono font-medium">{money(total)}</span></div>
        <p className="mt-1 text-sm text-shell-muted">Démonstration : rien n'est payé ni envoyé.</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onBack} disabled={busy} className="min-h-12 rounded-lg border border-shell-line px-5 hover:border-shell-ink disabled:opacity-50">Retour</button>
          <button type="submit" aria-disabled={busy} className="btn-solid flex min-h-12 flex-1 items-center justify-center gap-2 font-medium">
            {busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden />Paiement en cours</> : `Payer ${money(total)}`}
          </button>
        </div>
        <p className="sr-only" role="status">{busy ? 'Paiement simulé en cours' : ''}</p>
      </div>
    </form>
  )
}

/** The receipt printed at the end of the simulation. */
export function Ticket({ order, onClose }: { order: Order; onClose: () => void }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus() }, [])
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <h3 ref={title} tabIndex={-1} className="text-2xl font-medium outline-none">Merci, c'est noté</h3>
        <p className="mt-1 text-shell-muted">Voici votre ticket de démonstration.</p>
        <div className="ticket-slot mt-6">
          <div className="ticket">
            <p className="flex justify-between"><b>Product DNA</b><span>{order.number}</span></p>
            <ul className="my-4 grid gap-3 border-y border-dashed border-current py-4">
              {order.lines.map((l) => (
                <li key={l.key} className="flex justify-between gap-4"><span>{l.qty} × {l.name}<small className="block">{l.variantLabel}</small></span><span className="shrink-0">{money(l.unitPrice * l.qty)}</span></li>
              ))}
            </ul>
            <p className="flex justify-between text-lg"><b>Total</b><b>{money(order.total)}</b></p>
            <p className="mt-4 flex justify-between gap-4"><span>Livraison</span><span className="text-right">{order.delivery}</span></p>
            <p className="flex justify-between gap-4"><span>Paiement</span><span className="text-right">{order.payment}</span></p>
            <span className="ticket-code" aria-hidden />
            <p className="text-center">Aucun paiement effectué</p>
          </div>
        </div>
      </div>
      <div className="border-t border-shell-line p-5"><button type="button" onClick={onClose} className="btn-solid min-h-12 w-full font-medium">Continuer mes achats</button></div>
    </div>
  )
}
