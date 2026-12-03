import { motion } from 'framer-motion'
import { forwardRef } from 'react'
import { officialOf } from '../data'
import { useStage } from '../state/stage'
import { BuyPanel } from './BuyPanel'
import { Gallery } from './photos'
import { Stars } from './controls'
import { specValue } from '../lib/format'

/** Hero with two layouts chosen by the composition (split / blueprint). */
export const Hero = forwardRef<HTMLDivElement>(function Hero(_, buyRef) {
  const { c } = useStage()
  switch (c.hero) {
    case 'blueprint': return <Blueprint buyRef={buyRef} />
    default: return <Split buyRef={buyRef} />
  }
})

type R = { buyRef: React.ForwardedRef<HTMLDivElement> }

function Label() {
  const { c } = useStage()
  return (
    <p className="object-label mb-6"><b>N° {officialOf(c.product.id)?.ref ?? c.product.id}</b><span className="text-dna-muted">{c.product.brand}, {c.kicker.toLowerCase()}</span></p>
  )
}

function Split({ buyRef }: R) {
  const { c, sel, item } = useStage()
  const p = c.product
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-8 md:grid-cols-12 md:gap-10 md:px-10 md:pt-14">
      <motion.div variants={item} initial="hidden" animate="show" custom={0} className="min-w-0 md:col-span-7">
        <Label />
        <h1 className="dna-display text-[2.5rem] sm:text-5xl lg:text-6xl">{p.name}</h1>
        <p className="mt-4 max-w-lg text-xl text-dna-muted text-pretty">{p.tagline}</p>
        {p.rating && <div className="mt-4"><Stars value={p.rating.average} count={p.rating.count} /></div>}
        <div className="mt-6 max-w-2xl"><Gallery product={p} colorId={sel.colorId} /></div>
      </motion.div>
      <motion.div variants={item} initial="hidden" animate="show" custom={1} className="md:col-span-5">
        <p className="mb-6 text-lg leading-relaxed text-pretty">{p.description}</p>
        <BuyPanel ref={buyRef} />
      </motion.div>
    </div>
  )
}

function Blueprint({ buyRef }: R) {
  const { c, sel, item, reduced } = useStage()
  const p = c.product
  const facts = [
    ...p.specs.flatMap((g) => g.items).filter((i) => i.unit === 'kg').slice(0, 1).map((i) => ({ k: 'Poids', v: specValue(i.value, i.unit) })),
    ...p.specs.flatMap((g) => g.items).filter((i) => i.label === 'Groupe' || i.label === 'Cassette').map((i) => ({ k: i.label, v: specValue(i.value, i.unit) })),
    ...p.specs.flatMap((g) => g.items).filter((i) => /pneu max/i.test(i.label)).map((i) => ({ k: 'Pneu max.', v: specValue(i.value, i.unit) })),
  ]
  return (
    <div>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-8 md:px-10 lg:grid-cols-12 lg:pt-12">
        <motion.div variants={item} initial="hidden" animate="show" custom={0} className="min-w-0 lg:col-span-8">
          <Label />
          <h1 className="dna-display text-5xl sm:text-6xl lg:text-7xl">{p.name}</h1>
          <p className="mt-3 max-w-xl text-lg text-dna-muted text-pretty">{p.tagline}</p>
          <div className="relative mt-4">
            <div className="mb-6"><Gallery product={p} colorId={sel.colorId} /></div>
          </div>
          <dl className="grid grid-cols-2 border-t border-dna-line sm:grid-cols-4">
            {facts.map((f, i) => (
              <motion.div key={f.k} className="border-b border-r border-dna-line px-3 py-4 last:border-r-0 sm:border-b-0"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.5 + i * 0.08 }}>
                <dt className="dna-data text-xs text-dna-muted">{f.k}</dt>
                <dd className="dna-data mt-1 text-lg">{f.v}</dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
        <motion.div variants={item} initial="hidden" animate="show" custom={1} className="lg:col-span-4">
          <p className="mb-6 leading-relaxed text-dna-muted text-pretty">{p.description}</p>
          <BuyPanel ref={buyRef} />
        </motion.div>
      </div>
    </div>
  )
}
