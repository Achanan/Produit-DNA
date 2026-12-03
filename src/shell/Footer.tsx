import { datasetMeta } from '../data'
import { Mark } from './Header'

export function Footer() {
  return (
    <footer className="border-t border-shell-line bg-shell">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-sm text-shell-muted md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-3"><Mark className="h-6 w-6 shrink-0" /> Product DNA — prototype étudiant, pas un site officiel Decathlon.</div>
        {datasetMeta.status === 'sample' && <p className="max-w-xl">{datasetMeta.note}</p>}
      </div>
    </footer>
  )
}
