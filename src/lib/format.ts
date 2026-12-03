export const money = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency, minimumFractionDigits: n % 1 === 0 && n >= 100 ? 0 : 2 }).format(n)

export const specValue = (v: string | number, unit?: string) => `${typeof v === 'number' ? v.toLocaleString('en-GB') : v}${unit ? (unit === 'T' ? unit : ` ${unit}`) : ''}`
