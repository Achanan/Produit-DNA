import { ArrowRight, Play } from 'lucide-react'
import { compositions } from '../data/compositions'
import { ARCHETYPES } from '../engine/archetypes'
import { TRAIT_ORDER } from '../engine/dna'

// Illustrations are drawn from real compositions, not invented figures.
const bike = compositions.find((c) => c.product.details?.kind === 'bike') ?? compositions[0]
const unprofiled = compositions.find((c) => !c.profile)
const pretty = (id: string) => id.replace(/^(bike|sock|shoe|tent)-/, '').replace(/-/g, ' ').replace(/^./, (m) => m.toUpperCase())

export function HowItWorks({ onTour }: { onTour: () => void }) {
  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-16 bg-paper text-paper-ink">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <h2 id="how-title" className="shell-title text-center text-4xl md:text-6xl">
          <span className="block">How a page</span>
          <span className="block text-[#6B737E]">is composed</span>
        </h2>

        <ol className="mt-14 grid gap-4 md:grid-cols-5">
          <Card className="md:col-span-3" title="Sequence" body="Six traits are derived from the product data: technicality, investment, performance, comfort, exposure and configurability.">
            <div className="w-full max-w-sm space-y-2.5">
              {TRAIT_ORDER.map((k) => {
                const t = bike.dna[k]
                return (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                    <span className="text-paper-muted">{t.label}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-white shadow-[inset_0_1px_2px_rgba(12,13,16,.08)]">
                      <span className="blue-glass block h-full rounded-full" style={{ width: `${Math.max(6, t.value * 100)}%` }} />
                    </span>
                    <span className="text-right font-mono text-paper-muted">{t.value.toFixed(2)}</span>
                  </div>
                )
              })}
              <p className="pt-1 text-xs text-paper-muted">{bike.product.name}</p>
            </div>
          </Card>

          <Card className="md:col-span-2" title="Decide" body="Ordered rules pick an archetype. A category profile can refine it with its own colours, type, motion and tools.">
            <div className="flex w-full max-w-xs flex-col gap-2 text-xs">
              {(['engineered', 'expedition', 'kinetic', 'effortless'] as const).map((id) => {
                const on = id === bike.archetype.id
                return (
                  <span key={id} className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${on ? 'blue-glass font-medium text-white' : 'glass-tile text-paper-muted'}`}>
                    {ARCHETYPES[id].label}
                    {on && <span className="font-mono text-[11px] text-white/90">match</span>}
                  </span>
                )
              })}
            </div>
          </Card>

          <Card className="md:col-span-2" title="Compose" body="Modules declare the data they need. The engine keeps what the product supports, orders it and explains every choice.">
            <div className="flex max-w-xs flex-wrap justify-center gap-2">
              {bike.modules.map((m, n) => (
                <span key={m} className={`rounded-full px-3 py-1.5 text-xs ${n === 0 ? 'blue-glass text-white' : 'glass-tile text-paper-ink'}`}>{pretty(m)}</span>
              ))}
            </div>
          </Card>

          <Card className="md:col-span-3" title="A new category on day one" body="A product without a presentation profile still gets a page, composed from its archetype. The swim goggles show it.">
            {unprofiled && (
              <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
                <span className="glass-tile rounded-2xl px-4 py-3">
                  <span className="block text-xs text-paper-muted">{unprofiled.product.sport} · no profile</span>
                  <span className="mt-0.5 block font-medium">{unprofiled.product.name}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-paper-muted" aria-hidden />
                <span className="blue-glass rounded-2xl px-4 py-3 font-medium text-white">{unprofiled.archetype.label} · by DNA</span>
              </div>
            )}
          </Card>
        </ol>

        <div className="mt-24 grid gap-10 md:mt-32 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <p className="shell-title text-4xl md:text-6xl" role="heading" aria-level={3}>
            <span className="block">Six traits.</span>
            <span className="block">Four archetypes.</span>
            <span className="block text-[#6B737E]">One engine.</span>
          </p>
          <div>
            <p className="max-w-md leading-relaxed text-paper-muted text-pretty">
              Every choice is traceable. Each product page ends with the traits, the rule that fired and the order of its modules.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={onTour} className="btn-glow flex min-h-12 items-center gap-2 rounded-full px-6 font-medium">
                <Play className="h-4 w-4" aria-hidden /> Watch it transform
              </button>
              <a href="#dna-readout" className="btn-line flex min-h-12 items-center rounded-full px-6 font-medium">Why this layout</a>
            </div>
          </div>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#0C0D10]/10 bg-[#0C0D10]/10 md:grid-cols-4">
          {Object.values(ARCHETYPES).map((a) => (
            <li key={a.id} className="flex items-center gap-3 bg-paper px-5 py-5 text-sm">
              <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: a.theme.accent }} aria-hidden />
              {a.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Card({ title, body, className = '', children }: { title: string; body: string; className?: string; children: React.ReactNode }) {
  return (
    <li className={`flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-[0_1px_2px_rgba(12,13,16,.04),0_12px_32px_-20px_rgba(12,13,16,.25)] ${className}`}>
      <div className="illo grid min-h-[240px] place-items-center rounded-[20px] p-6" aria-hidden>{children}</div>
      <div className="p-5 pt-6">
        <h3 className="text-lg font-medium tracking-tight">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-paper-muted text-pretty">{body}</p>
      </div>
    </li>
  )
}
