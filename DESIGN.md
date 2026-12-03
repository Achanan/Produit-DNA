# Product DNA — creative direction & architecture

## 1. Creative direction

**Idea:** the storefront is a constant; the product is the variable. A dark shell
(charcoal `#0C0D10`, electric blue `#0A6EE6` with glow, light-weight Inter headlines, glass
secondary buttons, one light card section) frames a *stage* that is entirely re-composed by
the product's DNA. The DNA is not hidden logic — it is the visual motif of the platform:
every product has a **DNA fingerprint** (a six-trait stripe code) shown on discovery
cards, in the switcher dock, and in the "Why this page looks like this" readout.

| Archetype   | Assigned when (engine rule)                 | Feel                     | Type                         | Motion personality            |
|-------------|---------------------------------------------|--------------------------|------------------------------|-------------------------------|
| Effortless  | low technicality, low investment            | warm, light, generous    | Bricolage Grotesque          | soft springs, slight bounce   |
| Engineered  | technicality > .6 and investment > .6       | dark blueprint, precise  | Barlow Condensed + JetBrains Mono | linear-ish expo, lines draw |
| Kinetic     | performance > .6                            | high contrast, forward   | Archivo (wide, italic)       | fast, skewed entrances        |
| Expedition  | exposure > .7                               | canvas, editorial        | Fraunces + Inter             | slow, calm fades              |

The glow and glass belong to the shell only. Inside the stage, colour, type and motion
change only because the product changes.

## 2. Signature transformation

1. **Dissolve** (≈260 ms): current modules exit in reverse stagger, hero visual blurs out.
2. **Sequencing sweep** (≈700 ms): a band in the *new* accent sweeps across the stage,
   carrying the readout `SEQUENCING · <category> → <archetype>`, while theme variables
   (registered with CSS `@property`) interpolate bg/ink/accent/radius under it.
3. **Settle**: the new composition enters with the archetype's own motion personality —
   blueprint lines draw for engineered, springs for effortless, etc.
4. Persistent elements (DNA fingerprint, buy bar) never unmount; their bars re-sequence
   with layout animation.

`prefers-reduced-motion` → sweep and staggers are skipped, colours cross-fade only.

## 3. Architecture

```
src/
  data/products.json        dataset (single source of truth)
  data/types.ts             schema types, discriminated `details` per category
  engine/dna.ts             product → 6 normalized traits (derived from data)
  engine/archetypes.ts      archetype defaults (theme, type, motion, generic modules)
  engine/profiles.ts        category presentation profiles (registry, optional)
  engine/compose.ts         product → Composition {theme, archetype, modules, trace}
  modules/registry.tsx      module id → {component, requires(product)}
  modules/*                 reusable adaptive modules (hero, buy panel, specs, …)
  categories/<cat>/*        category-only modules + illustrations
  shell/*                   header, landing, discovery, dock, cart drawer
  state/cart.tsx            cart context (localStorage)
```

Resolution order: `product.presentation.profile` → category profile → archetype default
(from DNA). Each module declares `requires(product)`; the engine drops modules whose
data is missing and records why in the trace. A new category works with **zero code**
(archetype fallback — see the swim goggles in the dataset); adding a profile file plus
optional modules gives it a specialised presentation.

## 4. Interaction flow

Landing → Discovery (filter by need, DNA fingerprints) → select → scroll to Stage →
transformation → explore category modules → configure variants → add to cart → drawer.
Product switching from the sticky dock replays the transformation in place. Deep link:
`#p-<id>`; browser back/forward walks product history.
