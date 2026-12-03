import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

const STIFF = 95
const DAMP = 2 * Math.sqrt(STIFF)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export interface Ring {
  index: number
  still: boolean
  dragging: boolean
  step: (by: number) => void
}

/** Bodies on a turning 3D ring: a spring follows `target`; each frame places every body by its angle. */
export function useRing(stage: RefObject<HTMLDivElement | null>, n: number, bodies: number, reduced: boolean): Ring {
  const [index, setIndex] = useState(0)
  const [still, setStill] = useState(false)
  const [dragging, setDragging] = useState(false)
  const s = useRef({ target: 0, cur: reduced ? 0 : -1.15, vel: 0, raf: 0, last: 0, w: 0, h: 0, visible: true, drag: false })

  const render = useCallback(() => {
    const el = stage.current
    if (!el) return
    const { w, h, cur } = s.current
    const phone = w < 600
    const R = w * (phone ? 0.72 : 0.62), P = w * (phone ? 1.9 : 1.65)
    const floor = h - 34, horizon = h * 0.36, slot = (2 * Math.PI) / bodies
    el.querySelectorAll<HTMLElement>('[data-body]').forEach((b, a) => {
      let phi = ((a - cur) * slot) % (2 * Math.PI)
      if (phi > Math.PI) phi -= 2 * Math.PI
      if (phi <= -Math.PI) phi += 2 * Math.PI
      const persp = P / (P + R * (1 - Math.cos(phi)))
      const sl = Math.abs(phi) / slot
      const scale = persp * (1 + 0.08 * clamp(1 - sl, 0, 1))
      const x = w / 2 + R * Math.sin(phi) * persp
      const y = horizon + (floor - horizon) * persp
      const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5)
      const opacity = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1)
      b.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - h).toFixed(1)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`
      b.style.opacity = opacity.toFixed(3)
      b.style.zIndex = String(Math.round(scale * 1000))
      b.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
      b.style.pointerEvents = opacity < 0.5 ? 'none' : 'auto'
      b.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : ''
    })
  }, [stage, bodies])

  const kick = useCallback(() => {
    const st = s.current
    if (st.raf || !st.visible || document.hidden) return
    st.last = 0
    const frame = (t: number) => {
      const dt = st.last ? Math.min(0.034, (t - st.last) / 1000) : 1 / 60
      st.last = t
      if (reduced) { st.cur = st.target; st.vel = 0 }
      else for (let i = 0; i < 3; i++) {
        const h = dt / 3
        st.vel += (-STIFF * (st.cur - st.target) - DAMP * st.vel) * h
        st.cur += st.vel * h
      }
      const done = Math.abs(st.cur - st.target) <= 0.0005 && Math.abs(st.vel) <= 0.0005
      if (done) { st.cur = st.target; st.vel = 0 }
      render()
      if (done && !st.drag) { st.raf = 0; setStill(true) }
      else if (!st.visible || document.hidden) st.raf = 0
      else st.raf = requestAnimationFrame(frame)
    }
    st.raf = requestAnimationFrame(frame)
  }, [reduced, render])

  const moveTo = useCallback((t: number) => {
    s.current.target = t
    setStill(false)
    setIndex(((t % n) + n) % n)
    kick()
  }, [kick, n])
  const step = useCallback((by: number) => moveTo(Math.round(s.current.target) + by), [moveTo])

  // Size, visibility and the first frames.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const st = s.current
    const ro = new ResizeObserver(() => { st.w = el.clientWidth; st.h = el.clientHeight; render(); kick() })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; if (st.visible) kick() })
    io.observe(el)
    const vis = () => kick()
    document.addEventListener('visibilitychange', vis)
    return () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); cancelAnimationFrame(st.raf); st.raf = 0 }
  }, [stage, render, kick])

  // Drag, swipe and sideways trackpad scroll.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const st = s.current
    let start: { x: number; y: number; t: number; id: number; touch: boolean } | null = null
    let samples: { x: number; time: number }[] = []
    let blockClick = 0, acc = 0, lock = 0
    const unit = () => Math.max(el.clientWidth < 600 ? 90 : 120, el.clientWidth * 0.3)
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      start = { x: e.clientX, y: e.clientY, t: st.target, id: e.pointerId, touch: e.pointerType !== 'mouse' }
      samples = []
    }
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      const dx = e.clientX - start.x, dy = e.clientY - start.y
      if (!st.drag) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { start = null; return }
        if (Math.abs(dx) <= 8 || Math.abs(dx) <= 1.2 * Math.abs(dy)) return
        st.drag = true
        el.setPointerCapture(e.pointerId)
        setDragging(true); setStill(false)
      }
      samples = [...samples.slice(-5), { x: e.clientX, time: e.timeStamp }]
      st.target = start.t - dx / unit()
      kick()
    }
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      if (st.drag) {
        const a = samples[0], b = samples[samples.length - 1]
        const v = a && b && b.time > a.time ? (b.x - a.x) / (b.time - a.time) : 0
        const dx = e.clientX - start.x, from = Math.round(start.t)
        let to = from
        if (start.touch) { if (Math.abs(dx) > 30 || Math.abs(v) > 0.3) to = from - Math.sign(dx) }
        else {
          to = Math.round(st.target - (v * 160) / unit())
          if (to === from && Math.abs(v) > 0.3) to = from - Math.sign(v)
          to = clamp(to, from - 2, from + 2)
        }
        st.drag = false
        blockClick = e.timeStamp + 60
        setDragging(false)
        moveTo(to)
      }
      start = null
    }
    const click = (e: MouseEvent) => { if (e.timeStamp < blockClick) { e.preventDefault(); e.stopPropagation() } }
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      if (e.timeStamp < lock) return
      acc += e.deltaX
      if (Math.abs(acc) > 45) { step(Math.sign(acc)); acc = 0; lock = e.timeStamp + 520 }
    }
    const noDrag = (e: Event) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('dragstart', noDrag)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('dragstart', noDrag)
    }
  }, [stage, kick, moveTo, step])

  return { index, still, dragging, step }
}
