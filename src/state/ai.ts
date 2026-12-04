import { useSyncExternalStore } from 'react'
import type { Level } from '../data/types'

/** Answer written by Claude on the server (api/adapt.ts). Without a server or a key, the local engine is used. */
export interface Answer {
  level: Level; title: string; lead: string; points: { term: string; text: string }[]
  sizeId: string; understood: string[]; caution: string; reviews: { author: string; why: string }[]
}
export interface AiState { ready: boolean; busy: boolean; failed: boolean; on: boolean; key: string; answer: Answer | null }

let state: AiState = { ready: false, busy: false, failed: false, on: false, key: '', answer: null }
const subs = new Set<() => void>()
const put = (p: Partial<AiState>) => { state = { ...state, ...p }; subs.forEach((f) => f()) }
const url = `${import.meta.env.BASE_URL}api/adapt`
const keyOf = (id: string, level: Level, need: string) => JSON.stringify([id, level, need])
const cache = new Map<string, Answer>()
let call: AbortController | null = null

let asked = false
function probe() {
  if (asked) return
  asked = true
  fetch(url).then((r) => (r.ok ? r.json() : null)).then((j) => put({ ready: j?.ready === true })).catch(() => {})
}

/** `on` is the visitor's choice: nothing is sent before they turn the AI on. */
export const setAi = (on: boolean) => { call?.abort(); put({ on, busy: false, failed: false, ...(on ? {} : { answer: null, key: '' }) }) }

export async function ask(id: string, level: Level, need: string): Promise<Answer | null> {
  if (!state.ready || !state.on) return null
  call?.abort()
  const mine = (call = new AbortController())
  const hit = cache.get(keyOf(id, level, need))
  if (!hit) put({ busy: true, failed: false, answer: null, key: '' })
  try {
    let a = hit
    if (!a) {
      const r = await fetch(url, { method: 'POST', body: JSON.stringify({ productId: id, level, need }), signal: AbortSignal.any([mine.signal, AbortSignal.timeout(30_000)]) })
      if (!r.ok) throw new Error(String(r.status))
      a = (await r.json()) as Answer
    }
    if (call !== mine) return null
    cache.set(keyOf(id, level, need), a)
    cache.set(keyOf(id, a.level, need), a)
    put({ busy: false, failed: false, answer: a, key: keyOf(id, a.level, need) })
    return a
  } catch {
    if (call === mine && !mine.signal.aborted) put({ busy: false, failed: true })
    return null
  }
}

/** The answer is shown only while it matches what the visitor sees. */
export function useAi(id: string, level: Level, need: string) {
  const s = useSyncExternalStore((f) => { subs.add(f); probe(); return () => subs.delete(f) }, () => state)
  return { ...s, answer: s.key === keyOf(id, level, need) ? s.answer : null }
}
