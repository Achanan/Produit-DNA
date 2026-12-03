import { Moon, ShoppingBag, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { usePrefs } from '../state/prefs'
import { compositions } from '../data/compositions'
import { HOME, pageOf } from '../lib/pages'
import { useCart } from '../state/cart'

export function Header({ product }: { product: boolean }) {
  const cart = useCart()
  const { dark, set } = usePrefs()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 h-16 text-shell-ink transition-[background-color,border-color] duration-300 ${scrolled ? 'border-b border-shell-line bg-shell' : 'border-b border-transparent bg-shell'}`}>
      <a href={product ? '#product' : '#top'} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        {product ? 'Aller au produit' : 'Aller au contenu'}
      </a>
      <div className={`relative mx-auto flex h-full items-center justify-between gap-3 px-5 md:px-10 ${product ? 'max-w-7xl' : ''}`}>
        <a href={HOME} className="flex items-center gap-2.5" aria-label="Product DNA, accueil">
          <Mark className="h-7 w-7" />
          <span className="text-[15px] font-medium tracking-tight">Product DNA</span>
        </a>
        {!product && (
          <nav aria-label="Pages produit" className="ml-auto hidden gap-6 pr-4 text-sm sm:flex">
            {compositions.map((c) => <a key={c.product.id} href={pageOf(c.product.id)} className="flex min-h-11 items-center underline-offset-4 hover:underline">{c.profile?.label ?? c.product.name}</a>)}
          </nav>
        )}
        <button type="button" aria-pressed={dark} aria-label="Mode sombre" title="Mode sombre" onClick={() => set({ theme: dark ? 'light' : 'dark' })}
          className={`${product ? 'ml-auto' : 'ml-auto sm:ml-0'} grid h-11 w-11 place-items-center rounded-lg border border-shell-line hover:border-shell-ink`}>
          {dark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />}
        </button>
        <button type="button" onClick={() => cart.setOpen(true)} className="btn-solid relative flex min-h-11 items-center gap-2 px-4 text-sm font-medium"
          aria-label={`Panier, ${cart.count} article${cart.count > 1 ? 's' : ''}`}>
          <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
          <span className="hidden sm:inline">Panier</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={cart.count} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}
              className="grid h-6 min-w-6 place-items-center rounded-full bg-shell px-1.5 text-xs font-medium tabular-nums text-shell-ink" aria-hidden>
              {cart.count}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  )
}

/** Mark: a short stripe code, like the one on an object label. */
export function Mark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      {[2, 6, 9, 14, 17, 21].map((x, i) => <rect key={x} x={x} y={4} width={i % 2 ? 1 : 2} height={16} />)}
    </svg>
  )
}
