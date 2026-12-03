import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'

export interface CartLine {
  key: string
  productId: string
  name: string
  variantLabel: string
  unitPrice: number
  qty: number
  swatch?: string
}

type Action =
  | { type: 'add'; line: CartLine }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }

function reducer(state: CartLine[], a: Action): CartLine[] {
  switch (a.type) {
    case 'add': {
      const hit = state.find((l) => l.key === a.line.key)
      return hit ? state.map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(l.qty + a.line.qty, 99) } : l)) : [...state, a.line]
    }
    case 'qty':
      return a.qty <= 0 ? state.filter((l) => l.key !== a.key) : state.map((l) => (l.key === a.key ? { ...l, qty: Math.min(a.qty, 99) } : l))
    case 'remove':
      return state.filter((l) => l.key !== a.key)
    case 'clear':
      return []
  }
}

const KEY = 'product-dna-cart-v1'
function load(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

interface CartCtx {
  lines: CartLine[]
  count: number
  subtotal: number
  open: boolean
  setOpen: (o: boolean) => void
  add: (l: CartLine) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  lastAdded: CartLine | null
}

const Ctx = createContext<CartCtx | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load)
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState<CartLine | null>(null)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* storage unavailable: cart lives in memory */ }
  }, [lines])
  useEffect(() => {
    if (!lastAdded) return
    const t = setTimeout(() => setLastAdded(null), 3200)
    return () => clearTimeout(t)
  }, [lastAdded])

  const add = useCallback((line: CartLine) => {
    dispatch({ type: 'add', line })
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
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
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
