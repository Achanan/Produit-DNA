import type { MouseEvent } from 'react'

/** Follows a link to a section, then puts the focus on its heading so the keyboard continues from there. */
export function goTo(e: MouseEvent<HTMLAnchorElement>) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const hash = e.currentTarget.hash
  const section = document.getElementById(hash.slice(1))
  const title = document.getElementById(section?.getAttribute('aria-labelledby') ?? '')
  if (!section || !title) return
  e.preventDefault()
  history.pushState(null, '', hash)
  title.tabIndex = -1
  title.focus({ preventScroll: true })
  section.scrollIntoView()
}
