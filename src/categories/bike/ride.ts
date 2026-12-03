/** Speed shared by everything that moves on the bike page. `kmh` glides towards `want`. */
export const ride = { kmh: 0, want: 0, scroll: 0 }

/** Calls `draw(dt, kmh)` on each frame while the page is visible. */
export function onRide(draw: (dt: number, kmh: number) => void) {
  let raf = 0, last = 0
  const frame = (t: number) => {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016
    last = t
    draw(dt, ride.kmh + ride.scroll)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
