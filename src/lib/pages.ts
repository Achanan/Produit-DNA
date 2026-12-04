/** Every product has its own HTML file. Also list new files in vite.config.ts. */
const PAGES: Record<string, string> = {
  'chaussettes-rs100': 'chaussettes.html',
  'gravel-grvl-af': 'velo.html',
}
export const HOME = `${import.meta.env.BASE_URL}index.html`
export const pageOf = (id: string) => (PAGES[id] ? import.meta.env.BASE_URL + PAGES[id] : HOME)
