import { Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { radio } from '../lib/arrows'
import type { ColorVariant, SizeVariant } from '../data/types'

export function Swatches({ colors, value, onChange, size = 'md', name }: { colors: ColorVariant[]; value?: string; onChange: (id: string) => void; size?: 'md' | 'lg'; name: string }) {
  const dim = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11'
  const current = colors.find((c) => c.id === value)
  return (
    <fieldset>
      <legend className="mb-3 text-sm text-dna-muted">
        Couleur <span className="font-medium text-dna-ink">{current?.name}</span>
      </legend>
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={`${name} couleur`}>
        {colors.map((c) => {
          const on = c.id === value
          return (
            <button
              key={c.id}
              {...radio(colors.map((x) => x.id), value, c.id)}
              aria-label={c.name}
              onClick={() => onChange(c.id)}
              className={`relative ${dim} rounded-full border border-dna-line transition-colors duration-150 hover:border-dna-ink`}
              style={{ background: c.hex }}
            >
              {on && (
                <motion.span layoutId={`swatch-ring-${name}`} className="absolute -inset-1.5 rounded-full border-2 border-dna-ink" transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} />
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function SizeGrid({ sizes, value, onChange, label = 'Taille', data, invalid, name }: { sizes: SizeVariant[]; value?: string; onChange: (id: string) => void; label?: string; data?: boolean; invalid?: boolean; name: string }) {
  const enabled = sizes.filter((s) => s.inStock !== false).map((s) => s.id)
  return (
    <fieldset>
      <legend className={`mb-3 text-sm ${invalid ? 'font-medium text-danger' : 'text-dna-muted'}`}>
        {invalid ? `Choisissez une ${label.toLowerCase()} pour continuer` : label}
      </legend>
      <div className={`grid ${sizes.some((s) => s.hint) ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3'} gap-2`} role="radiogroup" aria-label={`${name} ${label}`}>
        {sizes.map((s) => {
          const on = s.id === value
          const out = s.inStock === false
          return (
            <button
              key={s.id}
              {...radio(enabled, value, s.id)}
              disabled={out}
              onClick={() => onChange(s.id)}
              className={`relative min-h-12 rounded-dna-sm border px-2 py-2 text-sm transition-colors duration-200 ${data ? 'dna-data' : 'font-medium'} ${
                on ? 'border-dna-ink bg-dna-ink text-dna-bg' : out ? 'border-dna-line text-dna-muted line-through opacity-60' : `border-dna-line bg-dna-surface hover:border-dna-ink ${invalid ? 'border-danger' : ''}`
              }`}
            >
              <span className="block leading-tight">{s.label}</span>
              {s.hint && <span className={`block whitespace-nowrap text-xs leading-tight ${on ? '' : 'text-dna-muted'}`}>{s.hint}</span>}
              {out && <span className="sr-only"> (épuisé)</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function Stars({ value, count }: { value: number; count: number }) {
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className="flex" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 20 20" className="h-4 w-4">
            <defs>
              <linearGradient id={`st-${i}-${Math.round(value * 10)}`}>
                <stop offset={`${Math.max(0, Math.min(1, value - i)) * 100}%`} stopColor="currentColor" />
                <stop offset={`${Math.max(0, Math.min(1, value - i)) * 100}%`} stopColor="currentColor" stopOpacity=".2" />
              </linearGradient>
            </defs>
            <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" fill={`url(#st-${i}-${Math.round(value * 10)})`} />
          </svg>
        ))}
      </span>
      <span className="font-medium">{value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}</span>
      <span className="text-dna-muted">({count.toLocaleString('fr-FR')} avis)</span>
    </p>
  )
}

export function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-dna-line text-dna-accent">
        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
      </span>
      <span>{children}</span>
    </li>
  )
}
