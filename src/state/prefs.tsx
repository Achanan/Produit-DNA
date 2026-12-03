import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import type { Level } from '../data/types'

export interface Prefs {
  level: Level
  need: string
  calm: boolean
  contrast: boolean
  spacing: boolean
  scale: 100 | 115 | 130
  /** auto follows the device until the visitor chooses */
  theme: 'auto' | 'light' | 'dark'
}
const DEFAULTS: Prefs = { level: 'regulier', need: '', calm: false, contrast: false, spacing: false, scale: 100, theme: 'auto' }
const KEY = 'product-dna-prefs-v1'

function load(): Prefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return DEFAULTS
  }
}

const DARK = '(prefers-color-scheme: dark)'

const Ctx = createContext<{ prefs: Prefs; dark: boolean; set: (p: Partial<Prefs>) => void } | null>(null)

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(load)
  const [system, setSystem] = useState(() => matchMedia(DARK).matches)
  useEffect(() => {
    const m = matchMedia(DARK)
    const on = () => setSystem(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  const dark = prefs.theme === 'auto' ? system : prefs.theme === 'dark'
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#141513' : '#F4F4F4')
  }, [dark])
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = `${prefs.scale}%`
    root.classList.toggle('calm', prefs.calm)
    root.classList.toggle('more-contrast', prefs.contrast)
    root.classList.toggle('more-spacing', prefs.spacing)
    try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* storage unavailable */ }
  }, [prefs])
  const value = useMemo(() => ({ prefs, dark, set: (p: Partial<Prefs>) => setPrefs((o) => ({ ...o, ...p })) }), [prefs, dark])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePrefs() {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePrefs outside PrefsProvider')
  return c
}
