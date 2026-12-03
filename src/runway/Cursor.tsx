import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, type RefObject } from 'react'

/** Round cursor that follows the mouse with a little delay. It says what a click will do. */
export function Cursor({ stage, dragging }: { stage: RefObject<HTMLDivElement | null>; dragging: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = stage.current, dot = ref.current
    if (!el || !dot || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const slow = !matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, inside = false
    const frame = () => {
      const k = slow ? 0.18 : 1
      x += (tx - x) * k; y += (ty - y) * k
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = Math.hypot(tx - x, ty - y) > 0.2 ? requestAnimationFrame(frame) : 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      tx = e.clientX - r.left; ty = e.clientY - r.top
      if (!inside) { inside = true; x = tx; y = ty; dot.dataset.on = '' }
      const t = e.target as HTMLElement
      dot.dataset.mode = t.closest('.pin, .ring-arrow') ? 'dot' : t.closest('[data-front]') ? 'view' : 'drag'
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const leave = () => { inside = false; delete dot.dataset.on }
    el.classList.add('has-cursor')
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.classList.remove('has-cursor'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [stage])
  return (
    <span ref={ref} className={`ring-cursor ${dragging ? 'is-dragging' : ''}`} aria-hidden>
      <span className="ring-cursor-in"><span className="l-drag"><ChevronLeft strokeWidth={1.4} />Glisser<ChevronRight strokeWidth={1.4} /></span><span className="l-view">Entrer</span></span>
    </span>
  )
}
