import { motion } from 'framer-motion'
import type { BikeComponent, BikeGeometryRow } from '../../data/types'
import { frameModel, framePaths, type FrameModel } from './geometry'

interface Props {
  geo: BikeGeometryRow
  wheelDiameter: number
  tyreWidth: number
  ghost?: BikeGeometryRow
  highlight?: BikeComponent['id'] | null
  dims?: boolean
  drawIn?: boolean
  reduced?: boolean
  title: string
  className?: string
}

const VIEWBOX = '-820 -860 1880 1320'


export function BikeArt({ geo, wheelDiameter, tyreWidth, ghost, highlight, dims, drawIn, reduced, title, className }: Props) {
  const m = frameModel(geo, wheelDiameter, tyreWidth)
  const p = framePaths(m)
  const t = reduced ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  const dim = (id: BikeComponent['id']) => (highlight && highlight !== id ? 0.22 : 1)
  const hl = (id: BikeComponent['id']) => (highlight === id ? 'var(--dna-accent)' : 'var(--dna-ink)')
  const draw = drawIn && !reduced ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.4, ease: [0.65, 0, 0.35, 1] as [number, number, number, number] } } : {}

  const wheel = (at: { x: number; y: number }, id: 'rear' | 'front') => (
    <g key={id} opacity={highlight === 'brakes' ? 1 : dim('wheels')}>
      <motion.circle animate={{ cx: at.x, cy: -at.y }} transition={t} r={m.tyreR} fill="none" stroke={hl('wheels')} strokeWidth={m.tyre * 0.55} opacity={highlight === 'brakes' ? 0.2 : 0.9} />
      <motion.circle animate={{ cx: at.x, cy: -at.y }} transition={t} r={m.R - 22} fill="none" stroke="var(--dna-muted)" strokeWidth={6} opacity={highlight === 'brakes' ? 0.25 : 1} />
      <motion.circle animate={{ cx: at.x, cy: -at.y }} transition={t} r={82} fill="none" stroke={highlight === 'brakes' ? 'var(--dna-accent)' : 'var(--dna-muted)'} strokeWidth={highlight === 'brakes' ? 12 : 5} opacity={highlight && highlight !== 'brakes' && highlight !== 'wheels' ? 0.4 : 1} data-wheel={id} />
      <motion.g animate={{ x: at.x, y: -at.y }} transition={t} initial={false} stroke="var(--dna-muted)" strokeWidth={2} opacity={0.6}>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12
          const b = a + (i % 2 ? 1.2 : -1.2)
          return <line key={i} x1={Math.cos(b) * 24} y1={Math.sin(b) * 24} x2={Math.cos(a) * (m.R - 24)} y2={Math.sin(a) * (m.R - 24)} />
        })}
      </motion.g>
      <motion.circle animate={{ cx: at.x, cy: -at.y }} transition={t} r={16} fill="var(--dna-ink)" />
    </g>
  )

  return (
    <svg viewBox={VIEWBOX} role="img" aria-label={title} className={className}>
      <title>{title}</title>
      {ghost && <Ghost m={frameModel(ghost, wheelDiameter, tyreWidth)} />}
      <line x1={-820} x2={1060} y1={m.tyreR - m.rear.y + m.tyre * 0.27} y2={m.tyreR - m.rear.y + m.tyre * 0.27} stroke="var(--dna-line)" strokeWidth={3} />
      {wheel(m.rear, 'rear')}
      {wheel(m.front, 'front')}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g opacity={dim('drivetrain')}>
          <circle cx={0} cy={0} r={92} stroke={hl('drivetrain')} strokeWidth={highlight === 'drivetrain' ? 12 : 7} />
          <line x1={0} y1={0} x2={110} y2={140} stroke={hl('drivetrain')} strokeWidth={18} />
          <motion.path animate={{ d: `M 0 -92 L ${m.rear.x} ${-m.rear.y - 44} M 0 92 L ${m.rear.x} ${-m.rear.y + 44}` }} transition={t} stroke={hl('drivetrain')} strokeWidth={5} strokeDasharray="10 8" />
        </g>
        <motion.path {...draw} animate={{ d: p.rearTriangle, ...(drawIn && !reduced ? { pathLength: 1 } : {}) }} transition={t} stroke={hl('frame')} strokeWidth={20} opacity={dim('frame')} />
        <motion.path {...draw} animate={{ d: p.frontTriangle, ...(drawIn && !reduced ? { pathLength: 1 } : {}) }} transition={t} stroke={hl('frame')} strokeWidth={26} opacity={dim('frame')} />
        <motion.path animate={{ d: p.seatTube }} transition={t} stroke={hl('frame')} strokeWidth={24} opacity={dim('frame')} />
        <motion.path animate={{ d: p.headTube }} transition={t} stroke={hl('frame')} strokeWidth={44} opacity={dim('frame')} />
        <motion.path animate={{ d: p.fork }} transition={t} stroke={hl('fork')} strokeWidth={26} opacity={dim('fork')} />
        <g opacity={dim('cockpit')}>
          <motion.path animate={{ d: p.post }} transition={t} stroke="var(--dna-muted)" strokeWidth={22} />
          <motion.path animate={{ d: p.saddle }} transition={t} stroke={hl('cockpit')} strokeWidth={30} />
          <motion.path animate={{ d: p.stem }} transition={t} stroke={hl('cockpit')} strokeWidth={22} />
          <motion.path animate={{ d: p.bar }} transition={t} stroke={hl('cockpit')} strokeWidth={22} />
        </g>
      </g>
      {dims && <Dims geo={geo} m={m} t={t} />}
    </svg>
  )
}

function Ghost({ m }: { m: FrameModel }) {
  const p = framePaths(m)
  return (
    <g fill="none" stroke="var(--dna-accent)" strokeWidth={6} strokeDasharray="14 10" opacity={0.75} strokeLinejoin="round">
      <path d={p.frontTriangle} />
      <path d={p.rearTriangle} />
      <path d={p.fork} />
      <path d={p.stem} />
      <path d={p.saddle} />
      <circle cx={m.front.x} cy={-m.front.y} r={m.tyreR} />
    </g>
  )
}

function Dims({ geo, m, t }: { geo: BikeGeometryRow; m: FrameModel; t: object }) {
  const fs = 34
  return (
    <g fontFamily="var(--dna-font-data)" fontSize={fs} fill="var(--dna-accent)" stroke="var(--dna-bg)" strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
      <motion.line animate={{ x1: 0, y1: -geo.stack, x2: m.htTop.x, y2: -geo.stack }} transition={t} stroke="var(--dna-accent)" strokeWidth={4} strokeDasharray="12 8" />
      <motion.line animate={{ x1: m.htTop.x, y1: 0, x2: m.htTop.x, y2: -geo.stack }} transition={t} stroke="var(--dna-accent)" strokeWidth={4} strokeDasharray="12 8" />
      <line x1={-40} x2={40} y1={0} y2={0} stroke="var(--dna-accent)" strokeWidth={4} />
      <motion.text animate={{ x: m.htTop.x / 2, y: -geo.stack - 18 }} transition={t} textAnchor="middle">Reach {geo.reach}</motion.text>
      <motion.text animate={{ x: m.htTop.x - 24, y: -geo.stack * 0.66 }} transition={t} textAnchor="end">Stack {geo.stack}</motion.text>
      <motion.text animate={{ x: m.htBot.x + 150, y: -m.htBot.y - 60 }} transition={t} fill="var(--dna-muted)">{geo.headTubeAngle}°</motion.text>
      <motion.text animate={{ x: m.stTop.x - 190, y: -m.stTop.y * 0.92 }} transition={t} fill="var(--dna-muted)">{geo.seatTubeAngle.toLocaleString('fr-FR')}°</motion.text>
      <motion.text animate={{ x: (m.rear.x + m.front.x) / 2, y: 330 }} transition={t} textAnchor="middle" fill="var(--dna-muted)">Empattement {geo.wheelbase}</motion.text>
    </g>
  )
}
