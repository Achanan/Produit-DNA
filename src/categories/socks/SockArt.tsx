import { motion } from 'framer-motion'
import type { SockDetails } from '../../data/types'

type Zone = SockDetails['zones'][number]['id']

interface Props {
  color: string
  color2: string
  zone?: Zone | null
  title: string
  className?: string
  reduced?: boolean
}

export const SOCK_OUTLINE =
  'M 95 40 L 185 40 L 190 215 C 192 245 210 262 240 268 L 320 280 C 365 287 382 318 372 345 C 364 366 340 372 312 370 L 150 366 C 105 364 78 340 80 300 C 82 270 92 245 94 215 Z'

/** Hotspot centres in the 400×400 viewBox, shared with the comfort map. */
export const SOCK_ZONE_POS: Record<Zone, { x: number; y: number }> = {
  cuff: { x: 140, y: 62 },
  arch: { x: 236, y: 300 },
  heel: { x: 108, y: 330 },
  sole: { x: 200, y: 360 },
  toe: { x: 352, y: 330 },
}

export function SockArt({ color, color2, zone, title, className, reduced }: Props) {
  const t = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 200, damping: 28 }
  const on = (z: Zone) => zone === z
  const zf = (z: Zone, base: string) => (on(z) ? 'var(--dna-accent)' : base)
  return (
    <svg viewBox="0 0 420 420" role="img" aria-label={title} className={className}>
      <title>{title}</title>
      <defs>
        <clipPath id="sock-clip"><path d={SOCK_OUTLINE} /></clipPath>
        <pattern id="sock-rib" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="transparent" />
          <rect width="3" height="8" fill="rgba(0,0,0,.09)" />
        </pattern>
        <pattern id="sock-mesh" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.3" fill="rgba(0,0,0,.14)" />
        </pattern>
      </defs>
      <ellipse cx="225" cy="392" rx="160" ry="10" fill="var(--dna-ink)" opacity="0.08" />
      <g clipPath="url(#sock-clip)">
        <motion.rect x="0" y="0" width="420" height="420" animate={{ fill: color }} transition={t} />
        {/* breathable mesh zone on the instep */}
        <path d="M 190 150 L 196 228 C 205 252 225 262 255 268 L 300 276 L 300 255 C 260 245 230 225 214 150 Z" fill="url(#sock-mesh)" />
        <motion.rect x="0" y="36" width="420" height="44" animate={{ fill: zf('cuff', color) }} transition={t} />
        <rect x="0" y="36" width="420" height="44" fill="url(#sock-rib)" />
        <motion.path d="M 200 250 C 215 262 232 268 262 272 L 248 372 L 196 372 Z" animate={{ fill: zf('arch', color2), opacity: on('arch') ? 1 : 0.55 }} transition={t} />
        <motion.circle cx="100" cy="332" r="52" animate={{ fill: zf('heel', color2) }} transition={t} />
        <motion.rect x="140" y="350" width="200" height="30" animate={{ fill: zf('sole', color2), opacity: on('sole') ? 1 : 0.4 }} transition={t} />
        <motion.circle cx="372" cy="326" r="46" animate={{ fill: zf('toe', color2) }} transition={t} />
      </g>
      <path d={SOCK_OUTLINE} fill="none" stroke="var(--dna-ink)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M 95 80 L 186 80" stroke="var(--dna-ink)" strokeWidth="2" opacity=".35" />
    </svg>
  )
}
