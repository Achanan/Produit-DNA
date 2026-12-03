import { motion } from 'framer-motion'
import { Dna } from 'lucide-react'
import type { Composition } from '../engine/compose'
import { Photo } from '../modules/photos'
import { officialPhotos } from '../lib/photos'

interface Props {
  items: Composition[]
  current: string
  onPick: (id: string) => void
}

/** Sticky product switcher inside the stage. It lives in the themed area, so it morphs too. */
export function Dock({ items, current, onPick }: Props) {
  return (
    <nav aria-label="Changer de produit" className="sticky top-16 z-30 border-b border-dna-line bg-dna-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 md:px-10">
        <ul className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
          {items.map((c) => {
            const on = c.product.id === current
            return (
              <li key={c.product.id} className="shrink-0">
                <button type="button" onClick={() => onPick(c.product.id)} aria-current={on ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center gap-2.5 rounded-dna-sm px-3 text-sm transition-colors duration-200 ${on ? 'text-dna-accent-ink' : 'text-dna-muted hover:text-dna-ink'}`}>
                  {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-dna-sm bg-dna-accent" transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} />}
                  <span className="relative h-8 w-8 overflow-hidden rounded-full bg-[#F4F4F4]" aria-hidden><Photo src={officialPhotos(c.product.id)[0]} alt="" small className="h-full w-full object-cover" /></span>
                  <span className="relative whitespace-nowrap font-medium">{c.profile?.label ?? c.product.sport}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <a href="#dna-readout" className="flex min-h-11 shrink-0 items-center gap-2 rounded-dna-sm border border-dna-line px-3 text-sm hover:border-dna-ink">
          <Dna className="h-4 w-4" strokeWidth={1.5} aria-hidden /><span className="hidden md:inline">Pourquoi cette page</span><span className="sr-only md:hidden">Pourquoi cette page</span>
        </a>
      </div>
    </nav>
  )
}
