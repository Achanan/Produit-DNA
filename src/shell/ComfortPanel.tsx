import { useEffect, useRef, useState } from 'react'
import { Accessibility, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import type { Product } from '../data/types'
import { radio } from '../lib/arrows'
import { brief } from '../engine/personalize'
import { money } from '../lib/format'
import { usePrefs, type Prefs } from '../state/prefs'

const SCALES: Prefs['scale'][] = [100, 115, 130]
const btn = 'flex min-h-11 items-center gap-2 rounded-dna-sm border border-dna-line px-3 text-sm hover:border-dna-ink'

/** Level 3: calm reading, text size, spacing, contrast and spoken summary. Always in reach above the product. */
export function ComfortPanel({ product }: { product: Product }) {
  const { prefs, set } = usePrefs()
  const [open, setOpen] = useState(false)
  const toggles: { k: 'calm' | 'contrast' | 'spacing'; label: string }[] = [
    { k: 'calm', label: 'Lecture épurée' }, { k: 'contrast', label: 'Contraste renforcé' }, { k: 'spacing', label: 'Texte aéré' },
  ]
  return (
    <section aria-label="Confort de lecture" className="comfort relative z-20 border-b border-dna-line bg-dna-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3 py-2 md:px-10">
        <button type="button" aria-expanded={open} aria-controls="comfort-options" onClick={() => setOpen((v) => !v)} className={btn}><Accessibility className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Confort de lecture</button>
        <Speech key={`${product.id}-${prefs.level}`} product={product} />
      </div>
      <div id="comfort-options" hidden={!open}>
        <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-3 pb-3 md:px-10">
          {toggles.map((t) => <button key={t.k} type="button" aria-pressed={prefs[t.k]} onClick={() => set({ [t.k]: !prefs[t.k] })} className={`${btn} ${prefs[t.k] ? 'bg-dna-ink text-dna-bg' : ''}`}>{t.label}</button>)}
          <div className="flex gap-2" role="radiogroup" aria-label="Taille du texte">
            {SCALES.map((s) => <button key={s} {...radio(SCALES, prefs.scale, s)} onClick={() => set({ scale: s })} className={`${btn} ${prefs.scale === s ? 'bg-dna-ink text-dna-bg' : ''}`}>{s} %</button>)}
          </div>
        </div>
      </div>
    </section>
  )
}

function Speech({ product: p }: { product: Product }) {
  const { prefs } = usePrefs()
  const [state, setState] = useState<'idle' | 'on' | 'paused'>('idle')
  const run = useRef(0)
  useEffect(() => () => { run.current++; window.speechSynthesis?.cancel() }, [])
  if (!('speechSynthesis' in window)) return <p className="text-sm text-dna-muted">L'écoute n'est pas disponible sur ce navigateur.</p>
  const synth = window.speechSynthesis
  const stop = () => { run.current++; synth.cancel(); setState('idle') }
  const start = () => {
    const b = brief(p, prefs.level)
    // One utterance per sentence: long texts are cut off by some browsers.
    const parts = [`${p.name}, ${p.brand}.`, `Prix : ${money(p.price.amount)}.`, b.title, b.lead, ...b.points.map((x) => `${x.term} : ${x.text}`)]
    synth.cancel()
    const id = ++run.current
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t)
      u.lang = 'fr-FR'
      const end = () => { if (run.current === id && (i === parts.length - 1)) setState('idle') }
      u.onend = end
      u.onerror = () => { if (run.current === id) setState('idle') }
      synth.speak(u)
    })
    setState('on')
  }
  return (
    <>
      <button type="button" onClick={() => {
        if (state === 'idle') start()
        else if (state === 'on') { synth.pause(); setState('paused') }
        else { synth.resume(); setState('on') }
      }} className={btn}>
        {state === 'idle' ? <Volume2 className="h-4 w-4" strokeWidth={1.5} aria-hidden /> : state === 'on' ? <Pause className="h-4 w-4" strokeWidth={1.5} aria-hidden /> : <Play className="h-4 w-4" strokeWidth={1.5} aria-hidden />}
        {state === 'idle' ? 'Écouter la fiche' : state === 'on' ? 'Pause' : 'Reprendre'}
      </button>
      {state !== 'idle' && <button type="button" onClick={stop} className={btn}><VolumeX className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Arrêter</button>}
    </>
  )
}
