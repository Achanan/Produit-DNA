import { products } from '../data'
import type { BikeDetails, Product, SockDetails } from '../data/types'
import { specValue } from '../lib/format'

/** One view shown on the turning ring. Positions are in % of the cut-out image. */
export interface Exhibit {
  product: Product
  name: string
  cutout: string
  /** image width / height */
  ratio: number
  /** height on the ring, 1 = as tall as the stage allows */
  size: number
  pieces: { label: string; text: string; photo: string; x: number; y: number }[]
}

const bike = products.find((p) => p.details?.kind === 'bike')!
const sock = products.find((p) => p.details?.kind === 'socks')!

/** A bike part: its photo number in the official list, the fact to show and its place on the cut-out. */
function part(id: BikeDetails['components'][number]['id'], fact: string, photo: number, x: number, y: number) {
  const comp = (bike.details as BikeDetails).components.find((c) => c.id === id)!
  const s = comp.specs.find((i) => i.label === fact)
  return { label: comp.name, text: s ? `${s.label} : ${specValue(s.value, s.unit)}` : comp.summary, photo: `8766974-${photo}`, x, y }
}
function zone(id: SockDetails['zones'][number]['id'], photo: string, x: number, y: number) {
  const z = (sock.details as SockDetails).zones.find((i) => i.id === id)!
  return { label: z.label, text: z.body, photo, x, y }
}

const tent = products.find((p) => p.details?.kind === 'tent')!
const fact = (label: string, i: number, photo: string, x: number, y: number) => ({ label, text: tent.features[i].body, photo, x, y })

export const exhibits: Exhibit[] = [
  { product: bike, name: 'Le vélo entier', cutout: '8766974-0', ratio: 852 / 494, size: 0.72,
    pieces: [part('frame', 'Poids (M)', 10, 56, 43), part('drivetrain', 'Groupe', 6, 45, 71), part('wheels', 'Pneus', 11, 20, 36)] },
  { product: sock, name: 'La chaussette noire', cutout: '8795951-1', ratio: 422 / 624, size: 0.66,
    pieces: [zone('cuff', '8795951-1', 52, 18), zone('arch', '8795951-4', 40, 58), zone('toe', '8795951-2', 84, 92)] },
  { product: bike, name: "L'avant du vélo", cutout: '8766974-1', ratio: 504 / 686, size: 1,
    pieces: [part('cockpit', 'Évasement', 7, 60, 7), part('fork', 'Matière', 8, 60, 48), part('brakes', 'Disques', 8, 70, 63)] },
  { product: sock, name: 'La chaussette blanche', cutout: '8795952-1', ratio: 422 / 624, size: 0.66,
    pieces: [zone('cuff', '8795952-1', 52, 18), zone('arch', '8795952-4', 40, 58), zone('toe', '8795952-2', 84, 92)] },
  { product: tent, name: 'La tente', cutout: 'tente', ratio: 800 / 440, size: 0.66,
    pieces: [fact('Montage Easy', 0, 'tente-1', 50, 11), fact('Fresh & Black', 1, 'tente-2', 45, 55), fact('Testée sous la pluie', 2, 'tente-3', 78, 45)] },
  { product: sock, name: 'Le dos de la chaussette', cutout: '8795951-3', ratio: 412 / 640, size: 0.66,
    pieces: [zone('cuff', '8795951-3', 50, 18), zone('heel', '8795951-3', 18, 68), zone('sole', '8795951-4', 62, 88)] },
]
