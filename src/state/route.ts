import { useCallback, useEffect, useState } from 'react'

/** Deep links use a plain hash name, #p-<productId>, which also works inside sandboxed preview frames. */
export const parseProductHash = () => {
  const m = window.location.hash.match(/^#p-([\w-]+)$/) ?? window.location.hash.match(/^#\/p\/([\w-]+)/)
  return m ? m[1] : null
}

/** Back/forward walk the product history. Other in-page anchors (#discover…) leave the product alone. */
export function useProductRoute(fallback: string) {
  const [id, setId] = useState<string | null>(parseProductHash)
  useEffect(() => {
    const on = () => {
      const next = parseProductHash()
      if (next) setId(next)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = useCallback((next: string) => {
    setId(next)
    if (parseProductHash() !== next) window.location.hash = `#p-${next}`
  }, [])
  return { id: id ?? fallback, explicit: id !== null, go }
}
