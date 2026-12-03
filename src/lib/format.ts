export const money = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency, minimumFractionDigits: n % 1 === 0 && n >= 100 ? 0 : 2 }).format(n)

export const specValue = (v: string | number, unit?: string) => `${typeof v === 'number' ? v.toLocaleString('fr-FR') : v}${unit ? (unit === 'T' ? unit : ` ${unit}`) : ''}`
