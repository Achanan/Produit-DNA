import { compositions } from '../data/compositions'
import { money } from '../lib/format'
import { HOME, pageOf } from '../lib/pages'
import { Mark } from './Header'

const SOURCES = [
  ['Fichiers Decathlon', 'Photos, prix, tailles, stocks, note moyenne, matières et cotes du cadre.'],
  ['Page decathlonpro.fr', 'Chiffres et prix de la tente. Son image est un dessin.'],
  ['Démonstration', "Textes des avis, notes des sports, notes de terrain et créneaux d'atelier."],
  ['Imaginé', 'Les souvenirs de 2046.'],
]

export function Footer({ wide }: { wide: boolean }) {
  const link = 'group flex min-h-11 items-center justify-between gap-6 border-b border-shell-line'
  return (
    <footer className="border-t border-shell-line bg-shell text-shell-ink">
      <div className={`mx-auto grid gap-10 px-5 py-12 md:grid-cols-2 md:px-10 lg:grid-cols-[3fr_4fr_5fr] lg:gap-16 ${wide ? '' : 'max-w-7xl'}`}>
        <div>
          <p className="flex items-center gap-2.5 font-medium"><Mark className="h-7 w-7 shrink-0" />Product DNA</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-shell-muted">Prototype étudiant pour la Nuit de l'Info 2026. Ce n'est pas un site officiel Decathlon.</p>
        </div>
        <nav aria-labelledby="footer-pages">
          <h2 id="footer-pages" className="mb-2 text-sm text-shell-muted">Les pages</h2>
          <ul>
            <li><a href={HOME} className={link}><span className="underline-offset-4 group-hover:underline">La salle</span></a></li>
            {compositions.map((c) => (
              <li key={c.product.id}>
                <a href={pageOf(c.product.id)} className={link}>
                  <span className="underline-offset-4 group-hover:underline">{c.product.name}</span>
                  <span className="text-sm tabular-nums text-shell-muted">{money(c.product.price.amount)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="mb-2 text-sm text-shell-muted">D'où viennent les données</h2>
          <dl className="text-sm">
            {SOURCES.map(([k, v]) => (
              <div key={k} className="grid min-h-11 items-center gap-x-6 border-b border-shell-line py-2.5 sm:grid-cols-[9rem_1fr]"><dt>{k}</dt><dd className="leading-snug text-shell-muted">{v}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </footer>
  )
}
