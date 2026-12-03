import raw from './products.json'
import type { Dataset, Product } from './types'

const dataset = raw as unknown as Dataset

function validate(p: Product): string[] {
  const errs: string[] = []
  if (!p.id || !p.name) errs.push('missing id/name')
  if (typeof p.price?.amount !== 'number') errs.push('price.amount must be a number')
  if (!Array.isArray(p.specs)) errs.push('specs must be an array')
  if (!p.variants) errs.push('variants missing')
  return errs
}

export const products: Product[] = dataset.products.filter((p) => {
  const errs = validate(p)
  if (errs.length && import.meta.env.DEV) console.warn(`[dataset] skipped ${p.id}:`, errs)
  return errs.length === 0
})
export const datasetMeta = dataset._meta
export const productById = (id: string) => products.find((p) => p.id === id)
