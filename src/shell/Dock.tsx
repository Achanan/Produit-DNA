import { ArrowLeft, ArrowRight, ChevronDown, Dna } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Composition } from '../engine/compose'
import { goTo } from '../lib/goTo'
import { HOME, pageOf } from '../lib/pages'

/** Module → section it draws, and the short name of its link. */
const LINKS: Record<string, [string, string]> = {
  'bike-geometry': ['geometry', 'Taille'], 'bike-components': ['components', 'Pièces'], 'bike-gears': ['gears', 'Vitesses'], 'bike-service': ['service', 'Atelier'], 'bike-terrain': ['terrain', 'Terrain'],
  'sock-size-finder': ['size', 'Taille'], 'sock-comfort-map': ['comfort', 'Zones'], 'sock-resistance': ['resistance', 'Résistance'],
  'sock-court': ['court', 'Terrain'],
  reviews: ['reviews', 'Avis'], 'second-life': ['second-life', 'Seconde vie'],
}

/** Section being read, for the link to underline. */
function useCurrent(ids: string) {
  const [now, setNow] = useState('')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      let found = ''
      for (const id of ids.split(' ')) {
        const el = document.getElementById(`section-${id}`)
        if (el && el.getBoundingClientRect().top < 200 && el.getBoundingClientRect().bottom > 200) found = id
      }
      setNow(found)
    }
    const on = () => { raf ||= requestAnimationFrame(read) }
    window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [ids])
  return now
}

/** The section links, folded in a menu where the bar is too narrow to show them. */
function SectionMenu({ links, now }: { links: [string, string][]; now: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])
  return (
    <div ref={root} className="lg:hidden"
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { setOpen(false); button.current?.focus() } }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="section-menu" onClick={() => setOpen((v) => !v)} className="dock-button flex min-h-11 items-center gap-1.5 px-3 text-sm">
        Sections<ChevronDown className={`h-4 w-4 ${open ? 'rotate-180' : ''}`} strokeWidth={1.5} aria-hidden />
      </button>
      <ul id="section-menu" hidden={!open} className="dock-menu">
        {links.map(([id, name]) => (
          <li key={id}><a href={`#${id}`} aria-current={now && id === `section-${now}` ? 'location' : undefined} onClick={(e) => { goTo(e); setOpen(false) }} className="flex min-h-11 items-center px-4">{name}</a></li>
        ))}
      </ul>
    </div>
  )
}

/** Sticky bar of a product page: back to the room, on to the other product's page. `readout` says if its section is on the page. */
export function Dock({ others, modules, readout }: { others: Composition[]; modules: string[]; readout: boolean }) {
  const links = modules.flatMap((m) => (LINKS[m] ? [LINKS[m]] : []))
  const now = useCurrent(links.map(([id]) => id).join(' '))
  const link = 'flex min-h-11 shrink-0 items-center gap-2 rounded-dna-sm px-3 text-sm whitespace-nowrap'
  return (
    <nav aria-label="Pages produit" className="dock sticky top-16 z-30 border-b border-dna-line bg-dna-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 md:px-10">
        <a href={HOME} className={`${link} text-dna-muted hover:text-dna-ink`}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden /><span className="max-[359px]:sr-only">La salle</span>
        </a>
        <SectionMenu now={now} links={[...links.map(([id, name]): [string, string] => [`section-${id}`, name]), ...(readout ? [['dna-readout', 'Pourquoi cette page'] as [string, string]] : [])]} />
        <ul className="mx-auto hidden lg:flex">
          {links.map(([id, name]) => (
            <li key={id}><a href={`#section-${id}`} onClick={goTo} aria-current={now === id ? 'location' : undefined}
              className={`flex min-h-11 items-center px-2.5 text-sm whitespace-nowrap underline-offset-8 hover:text-dna-ink ${now === id ? 'text-dna-ink underline decoration-2' : 'text-dna-muted'}`}>{name}</a></li>
          ))}
        </ul>
        <div className="no-scrollbar flex min-w-0 flex-1 lg:flex-none gap-2 overflow-x-auto *:first:ml-auto">
          {others.map((c) => (
            <a key={c.product.id} href={pageOf(c.product.id)} className={`${link} text-dna-muted hover:text-dna-ink`}>
              <span><span className="sr-only">Voir la page : </span>{c.profile?.label ?? c.product.sport}</span><ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </a>
          ))}
        </div>
        {readout && <a href="#dna-readout" onClick={goTo} className={`${link} hidden! border border-dna-line hover:border-dna-ink md:flex!`}>
          <Dna className="h-4 w-4" strokeWidth={1.5} aria-hidden />Pourquoi cette page
        </a>}
      </div>
    </nav>
  )
}
