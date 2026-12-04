// Turns the two official Decathlon files (data/official) into the compact file the site uses,
// and saves the official photos in public/official so the site works offline.
// Run: npm run import:official
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const read = (f) => JSON.parse(readFileSync(new URL(`../data/official/${f}`, import.meta.url)))
const out = {}
const photos = []
const keep = (id, url) => { photos.push([id, url]); return id }
for (const [id, file] of [['chaussettes-rs100', 'chaussettes.json'], ['gravel-grvl-af', 'velo.json']]) {
  const d = read(file)
  const models = d.models.filter((m) => m.skus.some((s) => s.channels?.includes('WEB')))
  const price = models[0].skus[0].price
  const initial = models[0].skus.flatMap((s) => s.informativePrices ?? []).find((p) => p.type === 'INITIAL')?.value
  out[id] = {
    source: file, ref: d.supermodelId, updated: d.freshness.loaderUpdateDate.slice(0, 10),
    brand: d.brandLabel, label: d.webLabel, price, initial, itemQuantity: models[0].skus[0].itemQuantity ?? 1,
    rating: { average: d.reviews.notation, count: d.reviews.count },
    colors: models.map((m) => ({ id: m.modelId, name: m.colors[0].colorLabel, hex: m.colors[0].colorHexa })),
    // stock[colour][size] = number of stores; online says if it can be ordered.
    stock: Object.fromEntries(models.map((m) => [m.modelId, Object.fromEntries(m.skus.map((s) => [s.sizeValueLabel, { stores: s.availableInStores?.length ?? 0, online: !!s.availableOnline }]))])),
    sizes: [...new Set(models.flatMap((m) => m.skus.map((s) => s.sizeValueLabel)))],
    composition: [...(models[0].composition ?? '').matchAll(/([\d.]+)% ([^,]+)/g)].map((m) => ({ material: m[2].trim(), percent: +m[1] })),
    // Local photo names, grouped by colour, in the order of the official file.
    images: Object.fromEntries(models.map((m) => [m.modelId, m.medias.images.product.map((x, i) => keep(`${m.modelId}-${i}`, x.url))])),
    catchline: d.catchline, designedFor: d.designedFor,
    texts: d.functionalities.map((f) => ({ title: f.functionalityTitle, body: f.functionalityValue })),
    sports: [...new Set((d.sports ?? d.sportDisciplines ?? []).map((s) => s.sportLabel ?? s.name))],
    care: [...d.careSymbols.map((c) => c.careSymbolLabel), ...(d.careInstructions ?? []).map((c) => c.name)],
    benefits: d.productBenefits.map((b) => ({ label: b.productBenefitLabel, value: b.productBenefitValue })),
    guarantee: d.guarantee, labTests: d.labTests, maintenance: d.maintenanceAdv, manual: d.notice ?? null,
    co2: d.climateImpactKgCO2e ? +d.climateImpactKgCO2e.total : null,
    spareParts: Object.fromEntries(models.map((m) => [m.modelId, m.sparePartsUrl ? `https://www.decathlon.fr/${m.sparePartsUrl}` : null])),
  }
}
writeFileSync(new URL('../src/data/official.json', import.meta.url), JSON.stringify(out, null, 2) + '\n')

const dir = new URL('../public/official/', import.meta.url)
mkdirSync(dir, { recursive: true })
for (const [id, url] of photos) {
  for (const w of [300, 1400]) {
    const r = await fetch(`${url}?format=auto&f=${w}x0`, { headers: { Accept: 'image/webp' } })
    if (!r.ok || r.headers.get('content-type')?.startsWith('image/webp') !== true) throw new Error(`${id}: ${r.status}`)
    writeFileSync(new URL(`${id}-${w}.webp`, dir), Buffer.from(await r.arrayBuffer()))
  }
}
console.log(`${photos.length} photos saved`)
