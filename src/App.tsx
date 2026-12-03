import { useEffect } from 'react'
import { compositionById } from './data/compositions'
import { CartProvider } from './state/cart'
import { Header } from './shell/Header'
import { Landing } from './shell/Landing'
import { Stage } from './shell/Stage'
import { AddedToast, CartDrawer } from './shell/CartDrawer'
import { Footer } from './shell/Footer'

/** The HTML file says which product it shows (data-product); the home page has none. */
const current = compositionById(document.documentElement.dataset.product ?? '')

export default function App() {
  // A page restored by the Back button keeps its old memory: reload so cart and settings are current.
  useEffect(() => {
    const on = (e: PageTransitionEvent) => { if (e.persisted) location.reload() }
    window.addEventListener('pageshow', on)
    return () => window.removeEventListener('pageshow', on)
  }, [])

  return (
    <CartProvider>
      <Header product={!!current} />
      {current ? <Stage c={current} /> : <Landing />}
      <Footer wide={!current} />
      <CartDrawer />
      <AddedToast />
    </CartProvider>
  )
}
