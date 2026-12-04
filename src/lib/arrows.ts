import type { KeyboardEvent } from 'react'

/**
 * Props of one radio button. `enabled` lists the choices that can be picked, in order.
 * Tab stops once per group: on the selected choice, or on the first one when nothing is selected.
 */
export function radio<T>(enabled: readonly T[], value: T | null | undefined, id: T) {
  const stop = enabled.find((x) => x === value) ?? enabled[0]
  return { type: 'button', role: 'radio', 'aria-checked': id === value, tabIndex: id === stop ? 0 : -1 } as const
}

/** Arrow keys, Home and End move inside any radio group or tab list of the page. */
export function onArrowKeys(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const el = (e.target as HTMLElement).closest<HTMLElement>('[role=radio],[role=tab]')
  const group = el?.closest('[role=radiogroup],[role=tablist]')
  if (!el || !group) return
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (step === undefined && e.key !== 'Home' && e.key !== 'End') return
  const all = [...group.querySelectorAll<HTMLButtonElement>('[role=radio]:not(:disabled),[role=tab]:not(:disabled)')]
  const i = all.indexOf(el as HTMLButtonElement)
  const next = e.key === 'Home' ? all[0] : e.key === 'End' ? all[all.length - 1] : all[(i + step! + all.length) % all.length]
  e.preventDefault()
  next.focus()
  next.click()
}
