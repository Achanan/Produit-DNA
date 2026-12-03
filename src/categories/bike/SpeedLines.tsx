import { useEffect, useRef } from 'react'
import { onRide, ride } from './ride'

/** Streaks that rush past. They follow the ride speed and how fast the visitor scrolls. */
export function SpeedLines({ count, alpha, master }: { count: number; alpha: number; master?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    const g = el?.getContext('2d')
    if (!el || !g) return
    let w = 0, h = 0, seen = true
    const size = () => { w = el.clientWidth; h = el.clientHeight; el.width = w; el.height = h }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
    io.observe(el)
    const lines = Array.from({ length: count }, () => ({ x: Math.random() * 1.4, y: Math.random(), z: 0.3 + Math.random() * 0.7 }))
    let y0 = window.scrollY
    const stop = onRide((dt, kmh) => {
      if (master) {
        ride.kmh += (ride.want - ride.kmh) * Math.min(1, dt * 1.6)
        const v = Math.abs(window.scrollY - y0) / dt / 60
        y0 = window.scrollY
        ride.scroll += (Math.min(60, v) - ride.scroll) * Math.min(1, dt * 6)
      }
      if (!seen) return
      g.clearRect(0, 0, w, h)
      g.strokeStyle = getComputedStyle(el).color
      for (const l of lines) {
        l.x -= (kmh / 30) * l.z * dt * 1.1
        if (l.x < -0.4) { l.x = 1.1 + Math.random() * 0.3; l.y = Math.random() }
        const len = Math.max(0, kmh) * l.z * 7
        g.globalAlpha = alpha * l.z * Math.min(1, kmh / 14)
        g.lineWidth = 1 + l.z * 2.4
        g.beginPath(); g.moveTo(l.x * w, l.y * h); g.lineTo(l.x * w + len, l.y * h); g.stroke()
      }
    })
    return () => { stop(); ro.disconnect(); io.disconnect() }
  }, [count, alpha, master])
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
