import { motion } from 'framer-motion'
import type { Composition } from '../engine/compose'
import { themeToVars } from '../engine/theme'
import { Fingerprint } from '../modules/Fingerprint'

export type SweepPhase = 'cover' | 'reveal'

/**
 * The signature transition. A band in the incoming product's accent sweeps across
 * the viewport; the composition swaps while it covers, then it uncovers the new identity.
 */
export function Sweep({ to, from, phase, onDone }: { to: Composition; from: Composition; phase: SweepPhase; onDone: (p: SweepPhase) => void }) {
  const ease = [0.7, 0, 0.2, 1] as [number, number, number, number]
  const vars = themeToVars(to.theme)
  return (
    <motion.div
      aria-hidden
      className="pointer-events-auto fixed inset-x-0 bottom-0 top-16 z-40 overflow-hidden"
      style={{ ...vars, background: to.theme.accent, color: to.theme.accentInk } as React.CSSProperties}
      initial={{ clipPath: 'inset(0 100% 0 0)' }}
      animate={phase === 'cover' ? { clipPath: 'inset(0 0% 0 0%)' } : { clipPath: 'inset(0 0% 0 100%)' }}
      transition={phase === 'cover' ? { duration: 0.46, ease } : { duration: 0.5, ease, delay: 0.32 }}
      onAnimationComplete={() => onDone(phase)}
    >
      <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-5 md:px-10">
        <motion.p className="font-mono text-xs opacity-80" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ delay: 0.2 }}>
          Sequencing product DNA: {from.archetype.label} to {to.archetype.label}
        </motion.p>
        <motion.p
          className="mt-4 text-5xl md:text-8xl"
          style={{ fontFamily: to.theme.fontDisplay, fontWeight: to.theme.displayWeight, fontStyle: to.theme.displayStyle, textTransform: to.theme.displayCase, letterSpacing: to.theme.displayTracking, fontStretch: to.theme.displayStretch, lineHeight: 0.95 }}
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.18, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {to.archetype.label}
        </motion.p>
        <motion.div className="mt-6 h-10 w-full max-w-md origin-left md:h-14" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.22, duration: 0.55, ease }}>
          <Fingerprint dna={to.dna} className="h-full w-full" />
        </motion.div>
        <p className="mt-4 max-w-md text-sm opacity-80">{to.product.name}</p>
      </div>
    </motion.div>
  )
}
