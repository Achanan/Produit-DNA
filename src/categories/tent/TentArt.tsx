import { motion } from 'framer-motion'

export function TentElevation({ color, color2, title, className }: { color: string; color2: string; title: string; className?: string }) {
  return (
    <svg viewBox="0 0 600 320" role="img" aria-label={title} className={className}>
      <title>{title}</title>
      <path d="M 0 250 C 90 200 160 190 240 214 C 330 238 420 170 600 196 L 600 320 L 0 320 Z" fill="var(--dna-line)" opacity=".7" />
      <path d="M 0 150 L 90 80 L 150 120 L 230 40 L 330 130 L 400 95 L 480 140 L 600 70" fill="none" stroke="var(--dna-muted)" strokeWidth="2" opacity=".5" />
      <circle cx="500" cy="60" r="18" fill="none" stroke="var(--dna-muted)" strokeWidth="2" opacity=".6" />
      <g transform="translate(150 120)">
        <motion.path d="M 10 140 C 40 30 120 0 150 0 C 180 0 260 30 290 140 Z" animate={{ fill: color }} transition={{ duration: 0.6 }} stroke="var(--dna-ink)" strokeWidth="3" strokeLinejoin="round" />
        <motion.path d="M 105 140 C 115 80 135 50 150 50 C 165 50 185 80 195 140 Z" animate={{ fill: color2 }} transition={{ duration: 0.6 }} stroke="var(--dna-ink)" strokeWidth="2.5" />
        <path d="M 150 0 L 150 140" stroke="var(--dna-ink)" strokeWidth="1.5" opacity=".35" />
        <path d="M 10 140 L -30 150 M 290 140 L 330 150" stroke="var(--dna-ink)" strokeWidth="1.5" />
        <path d="M 60 50 L -20 145 M 240 50 L 320 145" stroke="var(--dna-ink)" strokeWidth="1" strokeDasharray="3 5" opacity=".7" />
      </g>
    </svg>
  )
}

interface PlanProps {
  floor: { length: number; width: number }
  vestibules: number
  people: number
  gear: boolean
  riderCm?: number
  title: string
  className?: string
}

/** Top-down plan drawn to scale (1 unit = 1 cm). Mats use a common 183 × 51 cm reference size. */
export function TentFloorPlan({ floor, vestibules, people, gear, riderCm, title, className }: PlanProps) {
  const V = 70
  const W = floor.length
  const H = floor.width
  const matW = 51
  const matL = 183
  const gap = (H - people * matW) / (people + 1)
  return (
    <svg viewBox={`${-V - 20} ${-30} ${W + 2 * V + 40} ${H + 80}`} role="img" aria-label={title} className={className}>
      <title>{title}</title>
      {vestibules > 0 && <path d={`M 0 0 L ${-V} ${H / 2} L 0 ${H} Z`} fill="var(--dna-line)" stroke="var(--dna-muted)" strokeWidth="1.5" strokeDasharray="5 4" />}
      {vestibules > 1 && <path d={`M ${W} 0 L ${W + V} ${H / 2} L ${W} ${H} Z`} fill="var(--dna-line)" stroke="var(--dna-muted)" strokeWidth="1.5" strokeDasharray="5 4" />}
      <rect x="0" y="0" width={W} height={H} fill="var(--dna-surface)" stroke="var(--dna-ink)" strokeWidth="2.5" rx="4" />
      {Array.from({ length: people }).map((_, i) => (
        <motion.g key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}>
          <rect x={(W - matL) / 2} y={gap + i * (matW + gap)} width={matL} height={matW} rx="10" fill="var(--dna-accent)" opacity=".18" stroke="var(--dna-accent)" strokeWidth="1.5" />
          {riderCm && (
            <rect x={(W - riderCm) / 2} y={gap + i * (matW + gap) + matW / 2 - 4} width={riderCm} height="8" rx="4" fill={riderCm > W ? '#B42318' : 'var(--dna-accent)'} />
          )}
        </motion.g>
      ))}
      {gear && vestibules > 0 && (
        <g fill="var(--dna-muted)">
          <rect x={-V * 0.62} y={H / 2 - 18} width="28" height="36" rx="6" />
          {vestibules > 1 && <rect x={W + V * 0.62 - 28} y={H / 2 - 18} width="28" height="36" rx="6" />}
        </g>
      )}
      <g fontFamily="var(--dna-font-data)" fontSize="11" fill="var(--dna-muted)">
        <text x={W / 2} y={H + 22} textAnchor="middle">{W} cm</text>
        <text x={W + 8} y={-10}>{H} cm</text>
      </g>
    </svg>
  )
}
