import type { BikeGeometryRow } from '../data/types'

/** Official height range covered by the frame table. */
export const heightRange = (rows: BikeGeometryRow[]) => ({ min: rows[0].riderMin, max: rows[rows.length - 1].riderMax })

/**
 * The only sizing rule of the site. A height shared by two sizes goes to the larger one;
 * the last size also includes its upper limit. Outside the table: no advice.
 */
export function sizeForHeight(rows: BikeGeometryRow[], cm: number): BikeGeometryRow | undefined {
  const last = rows[rows.length - 1]
  return rows.find((r) => cm >= r.riderMin && (cm < r.riderMax || (r === last && cm === r.riderMax)))
}

export function heightNotCovered(rows: BikeGeometryRow[], cm: number) {
  const { min, max } = heightRange(rows)
  return `Le guide des tailles va de ${min} à ${max} cm. Il ne couvre pas ${cm} cm. Faites-vous conseiller en magasin.`
}

export const noGeometry = (size: string) => `Les cotes officielles du cadre ne sont pas disponibles pour la taille ${size}.`
