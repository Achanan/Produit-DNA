import { useEffect, useRef } from 'react'
import { Photo } from '../modules/photos'
import type { CartLine } from '../state/cart'

/** Asks before an article leaves the cart. The native dialog keeps the focus inside and closes with Escape. */
export function ConfirmRemove({ line, onCancel, onConfirm }: { line: CartLine; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    const back = document.activeElement as HTMLElement | null
    if (!d.open) d.showModal()
    return () => { d.close(); back?.focus() }
  }, [])
  return (
    <dialog ref={ref} role="alertdialog" aria-labelledby="remove-title" aria-describedby="remove-text" className="confirm"
      onCancel={(e) => { e.preventDefault(); onCancel() }} onKeyDown={(e) => { if (e.key === 'Escape') e.nativeEvent.stopImmediatePropagation() }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="p-6 text-center">
        <span className="mx-auto block h-24 w-24 overflow-hidden rounded-2xl bg-[#F4F4F4]"><Photo src={line.photo} alt="" small className="h-full w-full object-cover" /></span>
        <h2 id="remove-title" className="mt-5 text-xl font-medium">Retirer cet article ?</h2>
        <p id="remove-text" className="mt-2 text-shell-muted">{line.name}{line.variantLabel && `, ${line.variantLabel}`}</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" autoFocus onClick={onCancel} className="min-h-12 rounded-lg border border-shell-line hover:border-shell-ink">Garder</button>
          <button type="button" onClick={onConfirm} className="min-h-12 rounded-lg bg-[#B42318] font-medium text-white hover:bg-[#8F1B12]">Supprimer</button>
        </div>
      </div>
    </dialog>
  )
}
