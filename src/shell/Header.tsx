import { ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'
import { useCart } from '../state/cart'

export function Header() {
  const cart = useCart()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 h-16 text-shell-ink transition-[background-color,border-color] duration-300 ${scrolled ? 'border-b border-shell-line bg-[#0C0D10]/90 backdrop-blur-md' : 'border-b border-transparent bg-transparent'}`}>
      <a href="#experience" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
        Skip to product
      </a>
      <div className="relative mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
        <a href="#top" className="flex items-center gap-2.5" aria-label="Product DNA, home">
          <Mark className="h-7 w-7" />
          <span className="text-[15px] font-medium tracking-tight">Product DNA</span>
        </a>
        {/* Notch: the nav hangs from the top edge like a tab. */}
        <nav aria-label="Main" className={`absolute left-1/2 top-0 hidden -translate-x-1/2 items-center gap-1 rounded-b-2xl px-2 pb-1.5 pt-1 text-sm text-shell-muted transition-colors duration-300 md:flex ${scrolled ? 'bg-transparent' : 'border-x border-b border-shell-line bg-[#07080A]'}`}>
          <a className="rounded-lg px-3.5 py-2.5 hover:text-shell-ink" href="#how">How it works</a>
          <a className="rounded-lg px-3.5 py-2.5 hover:text-shell-ink" href="#discover">Discover</a>
          <a className="rounded-lg px-3.5 py-2.5 hover:text-shell-ink" href="#experience">Experience</a>
        </nav>
        <button type="button" onClick={() => cart.setOpen(true)} className="btn-glow relative flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium"
          aria-label={`Cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}>
          <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
          <span className="hidden sm:inline">Cart</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={cart.count} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}
              className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-xs font-semibold text-[#0057D6]" aria-hidden>
              {cart.count}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  )
}

/** Mark: a short stripe code, the platform motif. */
export function Mark({ className = 'h-8 w-8' }: { className?: string }) {
  const g = 'mark' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3AA0FF" />
          <stop offset="1" stopColor="#0057D6" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${g})`} />
      {[6, 9.5, 12, 16.5, 19, 23.5].map((x, i) => (
        <rect key={x} x={x} y={8} width={i % 2 ? 1.5 : 2.5} height={16} rx={0.5} fill="#fff" />
      ))}
    </svg>
  )
}
