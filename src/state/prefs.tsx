import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Level } from '../data/types'

export interface Prefs {
  level: Level
  need: string
  calm: boolean
  contrast: boolean
  spacing: boolean
  scale: 100 | 115 | 130
}
const DEFAULTS: Prefs = { level: 'regulier', need: '', calm: false, contrast: false, spacing: false, scale: 100 }
const KEY = 'product-dna-prefs-v1'

function load(): Prefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

const Ctx = createContext<{ prefs: Prefs; set: (p: Partial<Prefs>) => void } | null>(null)

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(load)
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = `${prefs.scale}%`
    root.classList.toggle('calm', prefs.calm)
    root.classList.toggle('more-contrast', prefs.contrast)
    root.classList.toggle('more-spacing', prefs.spacing)
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* storage unavailable */ }
  }, [prefs])
  const value = useMemo(() => ({ prefs, set: (p: Partial<Prefs>) => setPrefs((o) => ({ ...o, ...p })) }), [prefs])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePrefs() {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePrefs outside PrefsProvider')
  return c
}
