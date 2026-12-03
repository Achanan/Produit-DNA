import { motion } from 'framer-motion'
import type { ShoeDetails } from '../../data/types'
import { useStage } from '../../state/stage'
import { Section } from '../../modules/Section'
import { ShoeArt } from './ShoeArt'

const useShoe = () => {
  const s = useStage()
  return { ...s, d: s.c.product.details as ShoeDetails }
}

export function ShoeRide() {
  const { d, c, sel, reduced } = useShoe()
  const color = c.product.variants.colors?.find((x) => x.id === sel.colorId) ?? c.product.variants.colors?.[0]
  return (
    <Section id="ride" kicker="Ride profile" title="How it feels underfoot" intro="Midsole drawn to scale from the stack heights. The map places the shoe on the two axes runners ask about most.">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ShoeArt heel={d.heelStack} forefoot={d.forefootStack} color={color?.hex ?? '#ddd'} color2={color?.hex2 ?? '#000'} dims reduced={reduced}
            title={`Side profile: heel stack ${d.heelStack} mm, forefoot ${d.forefootStack} mm, drop ${d.drop} mm`} className="h-auto w-full" />
          <p className="mt-2 text-sm text-dna-muted">{d.weightGrams} g per shoe ({d.weightRefSize})</p>
        </div>
        <figure className="lg:col-span-5">
          <div className="relative aspect-square w-full max-w-sm border-l-2 border-b-2 border-dna-ink" role="img"
            aria-label={`Cushioning ${Math.round(d.cushioning * 100)} out of 100, responsiveness ${Math.round(d.responsiveness * 100)} out of 100`}>
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2" aria-hidden>
              {['Plush', 'Max energy', 'Firm', 'Snappy'].map((q, i) => (
                <span key={q} className={`flex p-3 text-xs text-dna-muted ${i % 2 ? 'justify-end' : ''} ${i > 1 ? 'items-end' : ''}`}>{q}</span>
              ))}
            </div>
            <span className="absolute left-1/2 top-0 h-full border-l border-dashed border-dna-line" aria-hidden />
            <span className="absolute left-0 top-1/2 w-full border-t border-dashed border-dna-line" aria-hidden />
            <motion.span className="absolute h-4 w-4 -translate-x-1/2 translate-y-1/2 rounded-full bg-dna-accent"
              initial={reduced ? false : { left: '50%', bottom: '50%', scale: 0 }} whileInView={{ left: `${d.responsiveness * 100}%`, bottom: `${d.cushioning * 100}%`, scale: 1 }}
              viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} style={{ left: `${d.responsiveness * 100}%`, bottom: `${d.cushioning * 100}%` }} aria-hidden>
              <span className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap text-sm font-medium">This shoe</span>
            </motion.span>
          </div>
          <figcaption className="mt-3 flex max-w-sm justify-between text-sm text-dna-muted">
            <span>↑ Cushioning</span><span>Responsiveness →</span>
          </figcaption>
        </figure>
      </div>
    </Section>
  )
}

export function ShoeTerrain() {
  const { d, reduced } = useShoe()
  return (
    <Section id="shoe-terrain" kicker="Where & how far" title="Surfaces and distances">
      <div className="grid gap-10 md:grid-cols-2">
        <ul className="grid gap-4">
          {d.terrain.map((t, i) => (
            <li key={t.label}>
              <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{t.label}</span><span className="dna-data">{Math.round(t.score * 100)}</span></div>
              <div className="h-3 -skew-x-12 bg-dna-line" aria-hidden>
                <motion.div className="h-full bg-dna-ink" initial={{ width: 0 }} whileInView={{ width: `${t.score * 100}%` }} viewport={{ once: true }}
                  transition={reduced ? { duration: 0 } : { duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </li>
          ))}
        </ul>
        <div>
          <h3 className="mb-4 text-sm text-dna-muted">Distances it is built for</h3>
          <ol className="flex items-center">
            {d.distances.map((x, i) => (
              <li key={x} className="flex flex-1 items-center">
                <span className="dna-display whitespace-nowrap text-2xl md:text-3xl">{x}</span>
                {i < d.distances.length - 1 && <span className="mx-3 h-0.5 flex-1 bg-dna-accent" aria-hidden />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}
