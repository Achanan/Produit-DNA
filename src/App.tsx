import { useCallback, useEffect } from 'react'
import { products } from './data'
import { preloadModules } from './modules/registry'
import { useProductRoute } from './state/route'
import { CartProvider } from './state/cart'
import { Header } from './shell/Header'
import { Landing } from './shell/Landing'
import { Stage } from './shell/Stage'
import { AddedToast, CartDrawer } from './shell/CartDrawer'
import { Footer } from './shell/Footer'

const FONT_FACES = ["600 1em 'Bricolage Grotesque Variable'", "300 1em 'Inter Variable'", "600 1em 'Barlow Condensed'", "400 1em 'JetBrains Mono Variable'"]

export default function App() {
  const { id, explicit, go } = useProductRoute(products[0].id)

  useEffect(() => {
    preloadModules()
    FONT_FACES.forEach((f) => document.fonts?.load(f).catch(() => {}))
    if (explicit) requestAnimationFrame(() => document.getElementById('experience')?.scrollIntoView())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback((pid: string, scroll = true) => {
    go(pid)
    if (scroll) document.getElementById('experience')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [go])

  const pick = useCallback((pid: string) => { open(pid, false) }, [open])

  return (
    <CartProvider>
      <Header />
      <Landing onOpen={(pid) => open(pid)} />
      <Stage productId={id} onPick={pick} />
      <Footer />
      <CartDrawer />
      <AddedToast />
    </CartProvider>
  )
}
