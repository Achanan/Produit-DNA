export interface CartLine {
  key: string
  productId: string
  name: string
  variantLabel: string
  unitPrice: number
  qty: number
  photo?: string
}

/*
 * The saved cart is the truth, shared by every tab. A change never writes a tab's old copy:
 * it reads the saved cart again, applies itself, and saves, one tab at a time.
 */
const KEY = 'product-dna-cart-v2'
/** Long enough for other tabs to receive a saved change before their turn. */
const SETTLE = 60

const isLine = (l: unknown): l is CartLine => {
  const x = l as Partial<CartLine> | null
  return !!x && typeof x.key === 'string' && typeof x.name === 'string' && Number.isFinite(x.unitPrice) && Number.isFinite(x.qty) && x.qty! >= 1
}

let memory: CartLine[] = []
let savedText: string | null = null
let canSave = true
const subs = new Set<() => void>()

/** The saved cart. Same list object while the saved text is the same, as React expects. */
function read(): CartLine[] {
  if (!canSave) return memory
  try {
    const text = localStorage.getItem(KEY)
    if (text !== savedText) {
      savedText = text
      const list: unknown = JSON.parse(text ?? '[]')
      memory = Array.isArray(list) ? list.filter(isLine).map((l) => ({ ...l, variantLabel: l.variantLabel ?? '' })) : []
    }
  } catch {
    memory = []
  }
  return memory
}

function write(next: CartLine[]) {
  memory = next
  try {
    savedText = JSON.stringify(next)
    localStorage.setItem(KEY, savedText)
  } catch {
    canSave = false // storage unavailable: the cart lives in this tab's memory
  }
  subs.forEach((f) => f())
}

/** Runs one change at a time across tabs, then leaves the others time to see it. */
async function inTurn<T>(job: () => T): Promise<T> {
  if (!navigator.locks) return job()
  let result!: T
  await new Promise<void>((done, fail) => {
    navigator.locks.request(KEY, async () => {
      result = job()
      done()
      await new Promise((r) => setTimeout(r, SETTLE))
    }).catch(fail)
  })
  return result
}

const update = (change: (lines: CartLine[]) => CartLine[]) => inTurn(() => {
  const now = read()
  const next = change(now)
  if (next !== now) write(next)
})

export const cartStore = {
  get: read,
  subscribe(f: () => void) {
    subs.add(f)
    // Another tab saved a change (key is null when all storage is cleared).
    const on = (e: StorageEvent) => { if (e.key === KEY || e.key === null) f() }
    window.addEventListener('storage', on)
    return () => { subs.delete(f); window.removeEventListener('storage', on) }
  },
  add: (line: CartLine) => update((now) => (now.some((l) => l.key === line.key)
    ? now.map((l) => (l.key === line.key ? { ...l, qty: Math.min(l.qty + line.qty, 99) } : l))
    : [...now, line])),
  /** A step, not a total, so that clicks in two tabs add up. Leaving the cart goes through `remove`. */
  step: (key: string, by: number) => update((now) => now.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(l.qty + by, 99)) } : l))),
  remove: (key: string) => update((now) => now.filter((l) => l.key !== key)),
  /** Empties the cart only if it is still exactly what the visitor agreed to pay. `onOk` runs just before. */
  place: (agreed: CartLine[], onOk: () => void) => inTurn(() => {
    if (signature(read()) !== signature(agreed)) return false
    onOk()
    write([])
    return true
  }),
}

export const signature = (lines: CartLine[]) => JSON.stringify(lines.map((l) => [l.key, l.qty, l.unitPrice]))
