import { motion } from 'framer-motion'
import { TRAIT_ORDER, type DNA } from '../engine/dna'

/**
 * The platform's visual motif: six traits rendered as a stripe code.
 * Same data, two readings — a compact code for cards and labelled bars for the readout.
 */
export function Fingerprint({ dna, className = '', color = 'currentColor', label }: { dna: DNA; className?: string; color?: string; label?: string }) {
  const stripes: { x: number; w: number }[] = []
  let x = 0
  TRAIT_ORDER.forEach((k, i) => {
    const v = dna[k].value
    const n = 2 + Math.round(v * 4)
    for (let j = 0; j < n; j++) {
      const w = 1 + ((i + j * 3 + Math.round(v * 10)) % 3)
      stripes.push({ x, w })
      x += w + 1.5
    }
    x += 4
  })
  const W = x
  return (
    <svg viewBox={`0 0 ${W} 20`} preserveAspectRatio="none" className={className} role="img" aria-label={label ?? 'Empreinte ADN du produit : ' + TRAIT_ORDER.map((k) => `${dna[k].label} ${Math.round(dna[k].value * 100)}%`).join(', ')}>
      {stripes.map((s, i) => (
        <rect key={i} x={s.x} y={0} width={s.w} height={20} fill={color} />
      ))}
    </svg>
  )
}

export function TraitBars({ dna, reduced, compact }: { dna: DNA; reduced?: boolean; compact?: boolean }) {
  return (
    <ul className={`grid ${compact ? 'gap-2' : 'gap-3'}`}>
      {TRAIT_ORDER.map((k, i) => {
        const t = dna[k]
        return (
          <li key={k} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-sm">
            <span className="text-dna-muted">{t.label}</span>
            <span className="relative h-2 overflow-hidden rounded-full bg-dna-line" aria-hidden>
              <motion.span
                className="absolute inset-y-0 left-0 rounded-full bg-dna-accent"
                initial={false}
                animate={{ width: `${t.value * 100}%` }}
                transition={reduced ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: i * 0.05 }}
              />
            </span>
            <span className="dna-data text-right tabular-nums">{Math.round(t.value * 100)}</span>
          </li>
        )
      })}
    </ul>
  )
}
