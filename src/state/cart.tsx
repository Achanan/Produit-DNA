import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { cartStore, type CartLine } from './cartStore'

export type { CartLine }

interface CartCtx {
  lines: CartLine[]
  count: number
  subtotal: number
  open: boolean
  setOpen: (o: boolean) => void
  add: (l: CartLine) => void
  step: (key: string, by: number) => void
  remove: (key: string) => void
  /** false when the cart changed and nothing was ordered */
  place: (agreed: CartLine[], onOk: () => void) => Promise<boolean>
  lastAdded: CartLine | null
}

const Ctx = createContext<CartCtx | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(cartStore.subscribe, cartStore.get)
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState<CartLine | null>(null)
  useEffect(() => {
    if (!lastAdded) return
    const t = setTimeout(() => setLastAdded(null), 3200)
    return () => clearTimeout(t)
  }, [lastAdded])

  const add = useCallback((line: CartLine) => {
    void cartStore.add(line)
    setLastAdded(line)
  }, [])
  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.unitPrice, 0),
      open,
      setOpen,
      add,
      step: (key, by) => void cartStore.step(key, by),
      remove: (key) => void cartStore.remove(key),
      place: cartStore.place,
      lastAdded,
    }),
    [lines, open, add, lastAdded],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart outside CartProvider')
  return c
}
