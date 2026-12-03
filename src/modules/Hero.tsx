import { motion } from 'framer-motion'
import { forwardRef } from 'react'
import { useStage } from '../state/stage'
import { BuyPanel } from './BuyPanel'
import { ProductArt } from './ProductArt'
import { Stars } from './controls'
import { specValue } from '../lib/format'

/** Hero with four layouts chosen by the composition (split / blueprint / poster / editorial). */
export const Hero = forwardRef<HTMLDivElement>(function Hero(_, buyRef) {
  const { c } = useStage()
  switch (c.hero) {
    case 'blueprint': return <Blueprint buyRef={buyRef} />
    case 'poster': return <Poster buyRef={buyRef} />
    case 'editorial': return <Editorial buyRef={buyRef} />
    default: return <Split buyRef={buyRef} />
  }
})

type R = { buyRef: React.ForwardedRef<HTMLDivElement> }

function Kicker() {
  const { c } = useStage()
  return (
    <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="font-semibold">{c.product.brand}</span>
      <span className="h-1 w-1 rounded-full bg-dna-muted" aria-hidden />
      <span className="text-dna-muted">{c.kicker}</span>
    </p>
  )
}

function Split({ buyRef }: R) {
  const { c, sel, item, reduced } = useStage()
  const p = c.product
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-8 md:grid-cols-12 md:gap-10 md:px-10 md:pt-14">
      <motion.div variants={item} initial="hidden" animate="show" custom={0} className="md:col-span-7">
        <Kicker />
        <h1 className="dna-display text-[2.75rem] sm:text-6xl lg:text-7xl">{p.name}</h1>
        <p className="mt-4 max-w-lg text-xl text-dna-muted text-pretty">{p.tagline}</p>
        {p.rating && <div className="mt-4"><Stars value={p.rating.average} count={p.rating.count} /></div>}
        <div className="relative mt-6 aspect-[5/4] w-full max-w-2xl">
          <div aria-hidden className="absolute inset-[6%] rounded-full bg-dna-accent opacity-10" />
          <ProductArt product={p} colorId={sel.colorId} sizeId={sel.sizeId} reduced={reduced} className="relative h-full w-full" />
        </div>
      </motion.div>
      <motion.div variants={item} initial="hidden" animate="show" custom={1} className="md:col-span-5 md:pt-24">
        <p className="mb-6 text-lg leading-relaxed text-pretty">{p.description}</p>
        <BuyPanel ref={buyRef} />
      </motion.div>
    </div>
  )
}

function Blueprint({ buyRef }: R) {
  const { c, sel, item, reduced } = useStage()
  const p = c.product
  const build = p.variants.builds?.find((b) => b.id === sel.buildId)
  const facts = [
    ...p.specs.flatMap((g) => g.items).filter((i) => i.unit === 'kg').slice(0, 1).map((i) => ({ k: 'Weight', v: build?.specs['Weight (M)'] ?? specValue(i.value, i.unit) })),
    ...(build ? [{ k: 'Gearing', v: build.specs['Gearing'] }, { k: 'Shifting', v: build.specs['Shifting'] }] : []),
    ...p.specs.flatMap((g) => g.items).filter((i) => /clearance/i.test(i.label)).map((i) => ({ k: 'Clearance', v: specValue(i.value, i.unit) })),
  ]
  return (
    <div className="blueprint-grid border-b border-dna-line">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-10 pt-8 md:px-10 lg:grid-cols-12 lg:pt-12">
        <motion.div variants={item} initial="hidden" animate="show" custom={0} className="lg:col-span-8">
          <p className="dna-data mb-4 text-sm text-dna-muted">
            {p.brand} · {c.kicker}
          </p>
          <h1 className="dna-display text-6xl sm:text-7xl lg:text-8xl">{p.name}</h1>
          <p className="mt-3 max-w-xl text-lg text-dna-muted text-pretty">{p.tagline}</p>
          <div className="relative mt-4">
            <ProductArt product={p} colorId={sel.colorId} sizeId={sel.sizeId} reduced={reduced} drawIn className="h-auto w-full" />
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
        <motion.div variants={item} initial="hidden" animate="show" custom={1} className="lg:col-span-4 lg:pt-28">
          <p className="mb-6 leading-relaxed text-dna-muted text-pretty">{p.description}</p>
          <BuyPanel ref={buyRef} />
        </motion.div>
      </div>
    </div>
  )
}

function Poster({ buyRef }: R) {
  const { c, sel, item, reduced } = useStage()
  const p = c.product
  const d = p.details?.kind === 'shoe' ? p.details : null
  const stats = d
    ? [{ k: 'Drop', v: `${d.drop}`, u: 'mm' }, { k: 'Heel stack', v: `${d.heelStack}`, u: 'mm' }, { k: 'Weight', v: `${d.weightGrams}`, u: 'g' }]
    : []
  return (
    <div className="overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 pt-8 md:px-10 md:pt-12">
        <motion.div variants={item} initial="hidden" animate="show" custom={0}>
          <Kicker />
          <h1 className="dna-display text-[3.25rem] leading-[0.85] sm:text-8xl lg:text-[9.5rem]">{p.name}</h1>
        </motion.div>
        <div className="relative -mt-4 grid gap-8 md:-mt-10 lg:grid-cols-12">
          <motion.div className="lg:col-span-8" initial={reduced ? false : { x: -120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}>
            <ProductArt product={p} colorId={sel.colorId} reduced={reduced} className="h-auto w-full" />
            <div className="grid grid-cols-3 gap-3 border-t-4 border-dna-ink pt-4">
              {stats.map((s) => (
                <div key={s.k}>
                  <p className="dna-display text-4xl md:text-6xl">{s.v}<span className="ml-1 text-lg md:text-2xl">{s.u}</span></p>
                  <p className="mt-1 text-sm text-dna-muted">{s.k}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-xl text-xl font-medium text-pretty">{p.tagline}</p>
          </motion.div>
          <motion.div variants={item} initial="hidden" animate="show" custom={2} className="pb-10 lg:col-span-4 lg:pt-16">
            {p.rating && <div className="mb-4"><Stars value={p.rating.average} count={p.rating.count} /></div>}
            <p className="mb-6 leading-relaxed text-dna-muted text-pretty">{p.description}</p>
            <BuyPanel ref={buyRef} />
          </motion.div>
        </div>
      </div>
    </div>
  )
}

function Editorial({ buyRef }: R) {
  const { c, sel, item, reduced } = useStage()
  const p = c.product
  const d = p.details?.kind === 'tent' ? p.details : null
  const facts = d
    ? [{ k: 'Sleeps', v: String(d.capacity) }, { k: 'Packed', v: `${d.packed.weightKg} kg` }, { k: 'Pitch', v: `${d.pitchMinutes} min` }]
    : []
  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 md:px-10 md:pt-14">
      <motion.div variants={item} initial="hidden" animate="show" custom={0} className="border-b border-dna-line pb-6">
        <Kicker />
        <h1 className="dna-display max-w-4xl text-5xl sm:text-6xl lg:text-[5.5rem]">{p.tagline}</h1>
      </motion.div>
      <div className="grid gap-10 py-10 lg:grid-cols-12">
        <motion.div variants={item} initial="hidden" animate="show" custom={1} className="lg:col-span-7">
          <ProductArt product={p} colorId={sel.colorId} reduced={reduced} className="h-auto w-full rounded-dna bg-dna-surface" />
          <div className="mt-8 grid gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-sm font-semibold text-dna-muted">{p.brand}</h2>
              <p className="dna-display mt-1 text-3xl">{p.name}</p>
              <p className="mt-4 text-lg leading-relaxed text-pretty first-letter:float-left first-letter:mr-2 first-letter:font-[family-name:var(--dna-font-display)] first-letter:text-6xl first-letter:leading-[0.8]">
                {p.description}
              </p>
            </div>
            <dl className="flex gap-6 md:flex-col md:border-l md:border-dna-line md:pl-6">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="text-xs text-dna-muted">{f.k}</dt>
                  <dd className="dna-display text-3xl">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
        <motion.div variants={item} initial="hidden" animate="show" custom={2} className="lg:col-span-5">
          {p.rating && <div className="mb-4"><Stars value={p.rating.average} count={p.rating.count} /></div>}
          <BuyPanel ref={buyRef} />
        </motion.div>
      </div>
    </div>
  )
}
