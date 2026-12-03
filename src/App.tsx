import { useCallback, useEffect, useState } from 'react'
import { products } from './data'
import { compositions } from './data/compositions'
import { preloadModules } from './modules/registry'
import { parseProductHash, useProductRoute } from './state/route'
import { CartProvider } from './state/cart'
import { Header } from './shell/Header'
import { Landing } from './shell/Landing'
import { Discovery } from './shell/Discovery'
import { HowItWorks } from './shell/HowItWorks'
import { Stage } from './shell/Stage'
import { AddedToast, CartDrawer } from './shell/CartDrawer'
import { Footer } from './shell/Footer'

const FONT_FACES = ["600 1em 'Bricolage Grotesque Variable'", "300 1em 'Inter Variable'", "600 1em 'Barlow Condensed'", "400 1em 'JetBrains Mono Variable'", "italic 800 1em 'Archivo Variable'", "500 1em 'Fraunces Variable'"]

export default function App() {
  const { id, explicit, go } = useProductRoute(products[0].id)
  const [tour, setTour] = useState(false)

  useEffect(() => {
    preloadModules()
    FONT_FACES.forEach((f) => document.fonts?.load(f).catch(() => {}))
    if (explicit) requestAnimationFrame(() => document.getElementById('experience')?.scrollIntoView())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback((pid: string, scroll = true) => {
    go(pid)
    if (scroll) document.getElementById('experience')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [go])

  const pick = useCallback((pid: string) => { setTour(false); open(pid, false) }, [open])

  // Auto tour: walks every identity, stops on any manual choice or Escape.
  useEffect(() => {
    if (!tour) return
    const order = compositions.map((c) => c.product.id)
    const t = setInterval(() => {
      const i = order.indexOf(parseProductHash() ?? order[0])
      go(order[(i + 1) % order.length])
    }, 4200)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setTour(false)
    window.addEventListener('keydown', esc)
    return () => { clearInterval(t); window.removeEventListener('keydown', esc) }
  }, [tour, go])

  const startTour = () => {
    document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })
    setTour((v) => !v)
  }

  return (
    <CartProvider>
      <Header />
      <Landing onOpen={(pid) => open(pid)} onTour={startTour} />
      <HowItWorks onTour={startTour} />
      <Discovery onOpen={(pid) => { setTour(false); open(pid) }} current={id} />
      <Stage productId={id} onPick={pick} tour={tour} onTour={() => setTour((v) => !v)} />
      <Footer />
      <CartDrawer />
      <AddedToast />
    </CartProvider>
  )
}
