import { useStage } from '../state/stage'
import { TraitBars } from '../modules/Fingerprint'
import { TRAIT_ORDER } from '../engine/dna'

const MODULE_NAMES: Record<string, string> = {
  hero: 'présentation', 'personal-brief': 'page adaptée', 'sock-comfort-map': 'zones', 'sock-resistance': 'résistance', 'sock-size-finder': 'taille', benefits: 'avantages', 'sock-materials': 'matières', 'official-sheet': 'fiche officielle', accessories: 'accessoires', reviews: 'avis', 'second-life': 'seconde vie', 'bike-geometry': 'géométrie', 'bike-components': 'composants', 'bike-gears': 'vitesses', 'bike-service': 'atelier', 'bike-terrain': 'terrain', 'sock-court': 'sur le court', 'tent-setup': 'montage', 'tent-weather': 'météo', 'tent-space': 'place', specs: 'caractéristiques',
}

/** Makes the adaptation engine legible: the traits, the rule that fired, and what was composed. */
export function Readout() {
  const { c, reduced } = useStage()
  return (
    <section id="dna-readout" aria-labelledby="readout-title" className="scroll-mt-32 border-t border-dna-line bg-dna-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:px-10 md:py-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="readout-title" className="dna-display mt-3 text-4xl md:text-5xl">Pourquoi cette page est ainsi</h2>
          <p className="mt-4 leading-relaxed text-dna-muted text-pretty">
            <strong className="text-dna-ink">{c.archetype.label}.</strong> {c.archetype.description}
          </p>
          <div className="mt-8"><TraitBars dna={c.dna} reduced={reduced} /></div>
        </div>
        <div className="lg:col-span-7">
          <ol className="grid gap-px overflow-hidden rounded-dna border border-dna-line bg-dna-line">
            {c.trace.map((t, i) => (
              <li key={t.step} className="grid grid-cols-[2.5rem_7rem_1fr] items-baseline gap-3 bg-dna-bg p-4 text-sm">
                <span className="dna-data text-dna-muted">{i + 1}</span>
                <span className="font-medium">{t.step}</span>
                <span className="text-dna-muted">{t.detail}</span>
              </li>
            ))}
          </ol>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-dna-muted">Ordre des modules</dt><dd className="mt-1">{c.modules.map((m) => MODULE_NAMES[m] ?? m).join(', ')}</dd></div>
            <div><dt className="text-dna-muted">Style de mouvement</dt><dd className="dna-data mt-1">{c.motion.name}</dd></div>
            <div className="sm:col-span-2">
              <dt className="text-dna-muted">D'où viennent les notes</dt>
              <dd className="mt-1 grid gap-1">
                {TRAIT_ORDER.map((k) => <span key={k}><span className="font-medium">{c.dna[k].label}:</span> <span className="text-dna-muted">{c.dna[k].why}</span></span>)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
