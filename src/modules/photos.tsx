import { useState, type ReactNode } from 'react'
import { officialPhotos } from '../lib/photos'
import type { Product } from '../data/types'

export const BIKE_ALT = ['Vélo vu de côté', 'Vélo vu de trois quarts avant', 'Trois cyclistes sur un chemin de terre', 'Vélo vu de trois quarts arrière', 'Guide officiel des tailles', 'Tableau officiel des cotes du cadre', 'Transmission', 'Cintre et leviers', 'Fourche et frein avant', 'Selle', 'Arrière du cadre', 'Pneu Hutchinson Touareg']
const ALT: Record<string, string[]> = {
  bike: BIKE_ALT,
  socks: ['Lot de trois paires', 'Chaussette vue de trois quarts', 'Détail de la pointe', 'Chaussette vue de dos', 'Chaussette vue de côté'],
}

/** One official photo, saved in public/official in two widths. */
export function Photo({ src, alt, className, small }: { src?: string; alt: string; className?: string; small?: boolean }) {
  if (!src) return null
  return <img src={`${import.meta.env.BASE_URL}official/${src}-${small ? 300 : 1400}.webp`} alt={alt} loading="lazy" decoding="async" className={className} />
}

/** The same photo without its backdrop. The outdoor photo and the two size charts keep theirs (charts must stay readable). */
const SOLID = new Set(['8766974-2', '8766974-4', '8766974-5', '8795951-0', '8795952-0'])
export function CutPhoto({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  if (!src || SOLID.has(src)) return <Photo src={src} alt={alt} className={className} />
  return <img src={`${import.meta.env.BASE_URL}cutouts/full/${src}.webp`} alt={alt} decoding="async" className={`cut-photo ${className}`} />
}

/** `first` replaces the first photo, for products that show it in their own way. */
export function Gallery({ product: p, colorId, first }: { product: Product; colorId?: string; first?: ReactNode }) {
  const list = officialPhotos(p.id, colorId)
  const [pos, setPos] = useState(0)
  const alts = ALT[p.details?.kind ?? ''] ?? []
  const i = Math.min(pos, list.length - 1)
  if (!list.length) return null
  return (
    <figure aria-label="Photos du produit" className="min-w-0">
      <div className="wall aspect-square overflow-hidden sm:aspect-[4/3]">
        {i === 0 && first ? first : <CutPhoto src={list[i]} alt={`${p.name} : ${alts[i] ?? `photo ${i + 1}`}`} className={`exhibit h-full w-full object-contain`} />}
      </div>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-1" role="group" aria-label="Choisir une photo">
        {list.map((src, k) => (
          <button key={src} type="button" aria-pressed={k === i} aria-label={`Photo ${k + 1} : ${alts[k] ?? ''}`} onClick={() => setPos(k)}
            className={`wall h-16 w-16 shrink-0 overflow-hidden rounded-dna-sm border ${k === i ? 'border-dna-ink' : 'border-dna-line'}`}>
            <Photo src={src} alt="" small className="exhibit h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </figure>
  )
}
