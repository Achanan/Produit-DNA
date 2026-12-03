import type { BikeGeometryRow } from '../../data/types'

export interface Pt { x: number; y: number }
const rad = (d: number) => (d * Math.PI) / 180
/** y-up millimetres → SVG (y-down) */
const s = (p: Pt) => ({ x: p.x, y: -p.y })

/** Computes frame points from a geometry row. Origin = bottom bracket. */
export function frameModel(g: BikeGeometryRow, wheelDiameter: number, tyre: number) {
  const rx = -Math.sqrt(g.chainstay ** 2 - g.bbDrop ** 2)
  const rear: Pt = { x: rx, y: g.bbDrop }
  const front: Pt = { x: rx + g.wheelbase, y: g.bbDrop }
  const htTop: Pt = { x: g.reach, y: g.stack }
  const ha = rad(g.headTubeAngle)
  const htBot: Pt = { x: htTop.x + g.headTubeLength * Math.cos(ha), y: htTop.y - g.headTubeLength * Math.sin(ha) }
  const sa = rad(g.seatTubeAngle)
  const stTop: Pt = { x: -g.seatTube * Math.cos(sa), y: g.seatTube * Math.sin(sa) }
  const stJoin: Pt = { x: stTop.x * 0.93, y: stTop.y * 0.93 }
  const ttFront: Pt = { x: htTop.x + 18 * Math.cos(ha), y: htTop.y - 18 * Math.sin(ha) }
  const dtFront: Pt = { x: htBot.x - 10 * Math.cos(ha), y: htBot.y + 10 * Math.sin(ha) }
  const post = g.seatTube + 170
  const saddle: Pt = { x: -post * Math.cos(sa), y: post * Math.sin(sa) }
  const steerTop: Pt = { x: htTop.x - 32 * Math.cos(ha), y: htTop.y + 32 * Math.sin(ha) }
  const clamp: Pt = { x: steerTop.x + 95, y: steerTop.y + 8 }
  const R = wheelDiameter / 2
  return { rear, front, htTop, htBot, stTop, stJoin, ttFront, dtFront, saddle, steerTop, clamp, R, tyreR: R + tyre * 0.75, tyre }
}

export type FrameModel = ReturnType<typeof frameModel>

const P = (p: Pt) => { const q = s(p); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}` }

/** All paths keep the same command structure across sizes so Framer Motion can morph them. */
export function framePaths(m: FrameModel) {
  const bb = { x: 0, y: 0 }
  const c = m.clamp
  return {
    frontTriangle: `M ${P(bb)} L ${P(m.dtFront)} L ${P(m.htBot)} L ${P(m.htTop)} L ${P(m.ttFront)} L ${P(m.stJoin)} Z`,
    seatTube: `M ${P(bb)} L ${P(m.stTop)}`,
    rearTriangle: `M ${P(bb)} L ${P(m.rear)} L ${P(m.stJoin)}`,
    fork: `M ${P(m.htBot)} L ${P(m.front)}`,
    headTube: `M ${P(m.htTop)} L ${P(m.htBot)}`,
    post: `M ${P(m.stTop)} L ${P(m.saddle)}`,
    saddle: `M ${P({ x: m.saddle.x - 150, y: m.saddle.y + 6 })} L ${P({ x: m.saddle.x + 110, y: m.saddle.y })}`,
    stem: `M ${P(m.htTop)} L ${P(m.steerTop)} L ${P(c)}`,
    bar: `M ${P(c)} C ${P({ x: c.x + 70, y: c.y })} ${P({ x: c.x + 80, y: c.y - 60 })} ${P({ x: c.x + 60, y: c.y - 110 })} C ${P({ x: c.x + 45, y: c.y - 140 })} ${P({ x: c.x + 5, y: c.y - 140 })} ${P({ x: c.x - 15, y: c.y - 125 })}`,
  }
}

export function recommendSize(rows: BikeGeometryRow[], heightCm: number) {
  return rows.find((r) => heightCm >= r.riderMin && heightCm < r.riderMax) ?? (heightCm < rows[0].riderMin ? rows[0] : rows[rows.length - 1])
}
