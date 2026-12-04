import { motion } from 'framer-motion'
import { forwardRef, lazy, Suspense } from 'react'
import { officialOf } from '../data'
import { useStage } from '../state/stage'
import { BikeHero } from '../categories/bike/BikeHero'
import { TentHero } from '../categories/tent/TentHero'
import { BuyPanel } from './BuyPanel'
import { Gallery } from './photos'
import { Stars } from './controls'

const SockLine = lazy(() => import('../categories/socks/SockLine'))

/** Hero with two layouts chosen by the composition (split / blueprint). */
export const Hero = forwardRef<HTMLDivElement>(function Hero(_, buyRef) {
  const { c } = useStage()
  switch (c.hero) {
    case 'blueprint': return <BikeHero ref={buyRef} />
    case 'camp': return <TentHero ref={buyRef} />
    default: return <Split buyRef={buyRef} />
  }
})

type R = { buyRef: React.ForwardedRef<HTMLDivElement> }

function Label() {
  const { c } = useStage()
  return (
    <p className="object-label mb-5"><b>N° {officialOf(c.product.id)?.ref ?? c.product.id}</b><span className="text-dna-muted">{c.product.brand}, {c.kicker.toLowerCase()}</span></p>
  )
}

function Split({ buyRef }: R) {
  const { c, sel, item } = useStage()
  const p = c.product
  const sock = p.details?.kind === 'socks' && !!p.variants.packs
  return (
    <div className="soft-hero mx-auto max-w-6xl px-5 pb-10 pt-10 text-center md:px-10 md:pt-14">
      <motion.div variants={item} initial="hidden" animate="show" custom={0} className="flex flex-col items-center">
        <Label />
        <h1 className="dna-display text-[3rem] sm:text-7xl lg:text-8xl">{p.name}</h1>
        <p className="mt-5 text-2xl text-dna-muted text-pretty">{p.tagline}</p>
        {p.rating && <div className="mt-4"><Stars value={p.rating.average} count={p.rating.count} /></div>}
      </motion.div>
      <motion.div variants={item} initial="hidden" animate="show" custom={2} className="soft-gallery mx-auto mt-4 max-w-4xl">
        <Gallery product={p} colorId={sel.colorId} first={sock ? <Suspense><SockLine /></Suspense> : undefined} />
      </motion.div>
      <motion.div variants={item} initial="hidden" animate="show" custom={4} className="soft-buy mt-10 text-left">
        <BuyPanel ref={buyRef} />
      </motion.div>
      <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-pretty">{p.description}</p>
    </div>
  )
}
