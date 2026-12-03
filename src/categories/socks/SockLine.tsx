import { AnimatePresence, motion } from 'framer-motion'
import { useStage } from '../../state/stage'

const CUTOUT: Record<string, string> = { '8795951': '8795951-1', '8795952': '8795952-1' }

/** The chosen lot, standing in a line: one sock per pair, so the line grows with the lot. */
export default function SockLine() {
  const { c, sel, reduced } = useStage()
  const pack = c.product.variants.packs?.find((x) => x.id === sel.packId)
  const color = c.product.variants.colors?.find((x) => x.id === sel.colorId)
  const n = pack?.qty ?? 3
  const shrink = n <= 3 ? 0.8 : n <= 6 ? 0.88 : 0.92
  const img = CUTOUT[sel.colorId ?? ''] ?? '8795952-1'
  return (
    <div role="img" aria-label={`Lot de ${n} paires, ${color?.name ?? ''}`} className="sock-line relative h-full w-full overflow-hidden">
      <AnimatePresence>
        {Array.from({ length: n }, (_, k) => {
          const scale = Math.pow(shrink, k)
          const pose = { left: `${20 + (64 * k) / Math.max(n - 1, 1)}%`, bottom: `${6 + (38 * k) / Math.max(n, 5)}%`, scale, opacity: 1 }
          return (
            <motion.div key={k} className="absolute h-[68%] origin-bottom" style={{ x: '-50%', zIndex: 20 - k, filter: k > 2 ? `blur(${Math.min((k - 2) * 0.4, 1.6)}px)` : undefined }}
              initial={reduced ? false : { left: '105%', bottom: pose.bottom, scale: scale * 0.8, opacity: 0 }} animate={pose}
              exit={reduced ? { opacity: 0 } : { left: '110%', opacity: 0 }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 95, damping: 19.5, delay: k * 0.04 }}>
              <span className="ring-shadow" aria-hidden />
              <img src={`${import.meta.env.BASE_URL}cutouts/${img}.webp`} alt="" draggable={false} className="relative h-full w-auto max-w-none" />
            </motion.div>
          )
        })}
      </AnimatePresence>
      <p className="absolute left-4 top-4 text-sm" aria-hidden>{n} paires</p>
    </div>
  )
}
