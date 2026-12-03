import { ArrowDown } from 'lucide-react'
import { officialOf } from '../data'
import { compositions } from '../data/compositions'
import { Photo } from '../modules/photos'
import { officialPhotos } from '../lib/photos'
import { money } from '../lib/format'

/** The room: both objects side by side, at very different scales. */
export function Landing({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="top" aria-labelledby="landing-title" className="wall bg-shell text-shell-ink">
      <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col px-5 pb-6 pt-24 md:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="text-sm text-shell-muted">Musée des réussites 2006–2046, salle du sport</p>
            <h1 id="landing-title" className="shell-title mt-4 text-[2.25rem] sm:text-5xl lg:text-[3.5rem]">
              Trois paires de chaussettes, un vélo gravel et deux pages sans rien en commun
            </h1>
          </div>
          <div className="md:col-span-4">
            <p className="text-lg leading-relaxed text-shell-muted text-pretty">
              Vous revenez de 2046. Chaque objet vous dit comment le choisir, le réparer et le transmettre.
            </p>
            <a href="#experience" className="btn-solid mt-6 inline-flex min-h-12 items-center gap-2 px-5 font-medium">
              Entrer dans la salle <ArrowDown className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
          </div>
        </div>
        <ul className="mt-8 grid flex-1 items-end gap-8 border-b border-shell-line md:grid-cols-[4fr_7fr]">
          {compositions.map((c) => (
            <li key={c.product.id}>
              <button type="button" onClick={() => onOpen(c.product.id)} className="group block w-full pb-4 text-left" aria-label={`Ouvrir ${c.product.name}`}>
                <Photo src={officialPhotos(c.product.id)[0]} alt=""
                  className={`exhibit w-full bg-transparent object-cover ${c.product.details?.kind === 'bike' ? 'aspect-[16/9] object-[50%_60%]' : 'soft-sides aspect-[4/3] object-[50%_70%]'}`} />
                <span className="mt-4 block">
                  <span className="object-label"><b>N° {officialOf(c.product.id)?.ref}</b><span className="text-shell-muted">{money(c.product.price.amount)}</span></span>
                  <span className="mt-2 block text-xl font-medium underline-offset-4 group-hover:underline">{c.product.name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-shell-muted">Prototype étudiant, pas un site officiel Decathlon. Photos et données : fichiers du défi.</p>
      </div>
    </section>
  )
}
