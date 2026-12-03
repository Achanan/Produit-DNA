import { Bike, Dumbbell, Footprints, Mountain, Tent, Waves, Shirt, type LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Product } from '../data/types'
import { BikeArt } from '../categories/bike/BikeArt'
import { SockArt } from '../categories/socks/SockArt'
import { ShoeArt } from '../categories/shoe/ShoeArt'
import { TentElevation } from '../categories/tent/TentArt'

const SPORT_ICON: Record<string, LucideIcon> = {
  Swimming: Waves, Cycling: Bike, Running: Footprints, 'Hiking & camping': Tent, Climbing: Mountain, Fitness: Dumbbell,
}

interface Props {
  product: Product
  colorId?: string
  sizeId?: string
  className?: string
  reduced?: boolean
  drawIn?: boolean
}

/** Illustration registry: picks a renderer from the product's data, with a typographic fallback. */
export function ProductArt({ product: p, colorId, sizeId, className, reduced, drawIn }: Props) {
  const color = p.variants.colors?.find((c) => c.id === colorId) ?? p.variants.colors?.[0]
  const hex = color?.hex ?? 'var(--dna-accent)'
  const hex2 = color?.hex2 ?? 'var(--dna-ink)'
  const d = p.details
  const title = p.media.alt
  switch (d?.kind) {
    case 'bike': {
      const geo = d.geometry.find((g) => g.size === sizeId) ?? d.geometry[Math.floor(d.geometry.length / 2)]
      return <BikeArt geo={geo} wheelDiameter={d.wheelDiameter} tyreWidth={d.tyreWidth} title={`${title}, size ${geo.size}`} className={className} reduced={reduced} drawIn={drawIn} />
    }
    case 'socks':
      return <SockArt color={hex} color2={hex2} title={`${title}, ${color?.name ?? ''}`} className={className} reduced={reduced} />
    case 'shoe':
      return <ShoeArt heel={d.heelStack} forefoot={d.forefootStack} color={hex} color2={hex2} title={`${title}, ${color?.name ?? ''}`} className={className} reduced={reduced} />
    case 'tent':
      return <TentElevation color={hex} color2={hex2} title={title} className={className} />
    default: {
      const Icon = SPORT_ICON[p.sport] ?? Shirt
      return (
        <div className={`${className ?? ''} grid place-items-center`} role="img" aria-label={title}>
          <motion.div animate={{ backgroundColor: hex }} className="grid aspect-square w-[70%] place-items-center rounded-full">
            <Icon className="h-1/2 w-1/2" style={{ color: 'var(--dna-bg)' }} strokeWidth={1.25} aria-hidden />
          </motion.div>
        </div>
      )
    }
  }
}
