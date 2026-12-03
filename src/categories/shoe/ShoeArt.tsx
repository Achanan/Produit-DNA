import { motion } from 'framer-motion'

interface Props {
  heel: number
  forefoot: number
  color: string
  color2: string
  title: string
  dims?: boolean
  className?: string
  reduced?: boolean
}

/** Side profile with a midsole drawn to the product's real stack heights (3 px per mm). */
export function ShoeArt({ heel, forefoot, color, color2, title, dims, className, reduced }: Props) {
  const k = 3
  const ground = 250
  const hy = ground - heel * k
  const fy = ground - forefoot * k
  const t = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 180, damping: 28 }
  const midsole = `M 70 ${ground - 8} L 470 ${ground - 8} C 520 ${ground - 10} 548 ${ground - 26} 566 ${fy + 10} L 560 ${fy} C 470 ${fy - 2} 300 ${(fy + hy) / 2} 120 ${hy} C 90 ${hy + 2} 66 ${hy + 16} 62 ${hy + 40} Z`
  const upper = `M 120 ${hy + 2} C 108 ${hy - 40} 112 ${hy - 90} 130 ${hy - 104} C 150 ${hy - 112} 178 ${hy - 104} 196 ${hy - 86} C 230 ${hy - 70} 262 ${hy - 70} 300 ${hy - 78} C 360 ${fy - 72} 430 ${fy - 52} 500 ${fy - 30} C 540 ${fy - 18} 562 ${fy - 8} 560 ${fy} C 470 ${fy - 2} 300 ${(fy + hy) / 2} 120 ${hy + 2} Z`
  return (
    <svg viewBox="0 0 640 300" role="img" aria-label={title} className={className}>
      <title>{title}</title>
      <line x1="20" x2="620" y1={ground} y2={ground} stroke="var(--dna-line)" strokeWidth="2" />
      <motion.path d={upper} animate={{ fill: color }} transition={t} stroke="var(--dna-ink)" strokeWidth="3" strokeLinejoin="round" />
      {/* lacing and stripe */}
      <g stroke="var(--dna-ink)" strokeWidth="3" strokeLinecap="round" opacity=".55">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={250 + i * 34} y1={hy - 72 + i * 6} x2={262 + i * 34} y2={hy - 56 + i * 8} />
        ))}
      </g>
      <motion.path d={`M 210 ${hy - 20} C 280 ${hy - 10} 360 ${fy - 30} 470 ${fy - 26}`} fill="none" animate={{ stroke: color2 }} transition={t} strokeWidth="10" strokeLinecap="round" />
      <path d={midsole} fill="var(--dna-surface)" stroke="var(--dna-ink)" strokeWidth="3" strokeLinejoin="round" />
      <motion.path d={`M 80 ${ground - 26} C 200 ${ground - 30} 380 ${ground - 26} 520 ${ground - 26}`} fill="none" animate={{ stroke: color2 }} transition={t} strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
      <path d={`M 70 ${ground - 8} L 470 ${ground - 8} C 520 ${ground - 10} 548 ${ground - 26} 566 ${fy + 10}`} fill="none" stroke="var(--dna-ink)" strokeWidth="9" strokeLinecap="round" />
      {dims && (
        <g fontFamily="var(--dna-font-data)" fontSize="15" fill="var(--dna-ink)">
          <line x1="40" x2="40" y1={ground} y2={hy} stroke="var(--dna-accent)" strokeWidth="3" />
          <line x1="32" x2="48" y1={hy} y2={hy} stroke="var(--dna-accent)" strokeWidth="3" />
          <text x="20" y={hy - 12}>{heel} mm</text>
          <line x1="600" x2="600" y1={ground} y2={fy} stroke="var(--dna-accent)" strokeWidth="3" />
          <line x1="592" x2="608" y1={fy} y2={fy} stroke="var(--dna-accent)" strokeWidth="3" />
          <text x="560" y={fy - 12}>{forefoot} mm</text>
          <line x1="120" x2="560" y1={hy} y2={hy} stroke="var(--dna-muted)" strokeWidth="1.5" strokeDasharray="4 6" />
          <text x="420" y={hy + 22} fill="var(--dna-muted)">drop {heel - forefoot} mm</text>
        </g>
      )}
    </svg>
  )
}
