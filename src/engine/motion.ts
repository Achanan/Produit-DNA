import type { Variants } from 'framer-motion'
import type { MotionPersonality } from './theme'

/** Turns a motion personality into Framer Motion variants for modules. */
export function moduleVariants(m: MotionPersonality, reduced: boolean): Variants {
  if (reduced) {
    return {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: 0.2 } },
      exit: { opacity: 0, transition: { duration: 0.15 } },
    }
  }
  const off = m.axis === 'x' ? { x: m.distance } : { y: m.distance }
  const on = m.axis === 'x' ? { x: 0 } : { y: 0 }
  return {
    hidden: { opacity: 0, ...off, skewX: m.skew, ...(m.blur ? { filter: `blur(${m.blur}px)` } : {}) },
    show: (i: number = 0) => ({
      opacity: 1,
      ...on,
      skewX: 0,
      ...(m.blur ? { filter: 'blur(0px)' } : {}),
      transition: { ...m.transition, delay: i * m.stagger },
    }),
    exit: { opacity: 0, y: -10, filter: 'blur(6px)', transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } },
  }
}
