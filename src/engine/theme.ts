export interface Theme {
  bg: string
  surface: string
  ink: string
  muted: string
  line: string
  accent: string
  accentInk: string
  radius: number
  fontDisplay: string
  fontBody: string
  fontData: string
  displayWeight: number
  displayStyle: 'normal' | 'italic'
  displayCase: 'none' | 'uppercase'
  displayTracking: string
  displayStretch: string
  scheme: 'light' | 'dark'
  /** colours that replace the ones above in dark mode */
  dark: Pick<Theme, 'bg' | 'surface' | 'ink' | 'muted' | 'line' | 'accent' | 'accentInk'>
}

export interface MotionPersonality {
  name: string
  /** distance modules travel on enter (px) */
  distance: number
  axis: 'x' | 'y'
  skew: number
  blur: number
  stagger: number
  transition: { type: 'spring'; stiffness: number; damping: number; mass?: number } | { duration: number; ease: [number, number, number, number] }
}

export const FONTS = {
  inter: "'Inter Variable', system-ui, sans-serif",
  bricolage: "'Bricolage Grotesque Variable', 'Inter Variable', sans-serif",
  barlow: "'Barlow Condensed', 'Inter Variable', sans-serif",
  nunito: "'Nunito Variable', 'Inter Variable', sans-serif",
  mono: "'JetBrains Mono Variable', ui-monospace, monospace",
}

export const themeFor = (t: Theme, dark: boolean): Theme => (dark ? { ...t, ...t.dark, scheme: 'dark' } : t)

export function themeToVars(t: Theme): Record<string, string> {
  return {
    '--dna-bg': t.bg,
    '--dna-surface': t.surface,
    '--dna-ink': t.ink,
    '--dna-muted': t.muted,
    '--dna-line': t.line,
    '--dna-accent': t.accent,
    '--dna-accent-ink': t.accentInk,
    '--dna-radius': `${t.radius}px`,
    '--dna-font-display': t.fontDisplay,
    '--dna-font-body': t.fontBody,
    '--dna-font-data': t.fontData,
    '--dna-display-weight': String(t.displayWeight),
    '--dna-display-style': t.displayStyle,
    '--dna-display-case': t.displayCase,
    '--dna-display-tracking': t.displayTracking,
    '--dna-display-stretch': t.displayStretch,
  }
}
