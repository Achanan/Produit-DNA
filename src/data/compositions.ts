import { products } from '.'
import { compose, type Composition } from '../engine/compose'

export const compositions: Composition[] = products.map(compose)
export const compositionById = (id: string) => compositions.find((c) => c.product.id === id)
