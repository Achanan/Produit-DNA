# Product DNA — adaptive sports commerce

**One commerce platform. Infinite product identities.**

Product DNA is a frontend concept for sports retail in which every product page is composed from that
product's own data. Layout, typography, colour, motion and interactive tools all change with the product:
a pair of everyday socks feels soft and effortless, while a carbon gravel bike becomes a precise technical
sheet. Switching products plays a transformation, so the page visibly re-forms instead of just swapping
content.

> Concept prototype, not an official Decathlon site. Product data, prices and ratings are sample
> placeholders (see [Data](#data)).

## Screenshots

| Landing | How a page is composed |
|---|---|
| ![Landing hero](docs/screenshots/hero.png) | ![How it works](docs/screenshots/how-it-works.png) |
| **DNA rings** | **Discover by need** |
| ![Six traits around the engine](docs/screenshots/dna-rings.png) | ![Discovery cards](docs/screenshots/discover.png) |
| **Adaptive product page (socks)** | **Engine overview** |
| ![Socks product page](docs/screenshots/product-socks.png) | ![Engine block](docs/screenshots/engine.png) |

<p align="center"><img src="docs/screenshots/mobile.png" alt="Landing on mobile" width="320"></p>

## Features

- **Adaptation engine:** six traits (technicality, investment, performance, comfort, exposure,
  configurability) are derived from product data, with no hand-tagging. Ordered rules pick one of four
  archetypes: Effortless, Engineered, Kinetic or Expedition.
- **Category profiles** refine an archetype with their own colours, type, motion and modules. A product
  without a profile still renders from its DNA alone, as the swim goggles show.
- **Data-driven modules:** each module declares the data it needs, and the engine drops modules the
  product can't support and records why.
- **Signature transformation:** a sweeping band covers the page while the composition swaps. Theme colours
  and radius are `@property`-registered CSS variables, so they interpolate rather than snap.
- **Category tools:**
  - Bike: a fit finder that redraws the frame from the geometry table, and size comparison.
  - Socks: comfort zones, a shoe-size finder and pack pricing.
  - Running shoes: a stack and drop visual.
  - Tent: a floor plan drawn to scale.
- **"Why this layout" readout** at the end of every page shows the traits, the rule that fired and the
  module order.
- **Storefront:** a landing page with a live specimen, discovery by need, a sticky product dock, an auto
  tour, deep links with back/forward history, a quick-buy bar and a cart drawer.
- **Accessibility:** keyboard navigation throughout, a focus-trapped cart drawer, live-region announcements
  and a pausable specimen. With `prefers-reduced-motion`, the sweep is skipped and colours only cross-fade.

## Tech stack

| Area | Tools |
|---|---|
| Framework | React 19, TypeScript (strict) |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties |
| Motion | Framer Motion |
| Icons | Lucide React |
| Fonts | Fontsource (Inter, Bricolage Grotesque, Barlow Condensed, Archivo, Fraunces, JetBrains Mono) |
| Linting | oxlint |

There is no backend, database or authentication; everything runs in the browser.

## Getting started

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
git clone https://github.com/Achanan/Produit-DNA.git
cd Produit-DNA
npm install
```

## Development commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server at http://localhost:5173 |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

The build uses a relative base (`base: './'`), so `dist/` can be served from any path or static host.

## What to try

1. Click **Watch it transform** on the landing page to auto-tour all five identities.
2. Switch products from the sticky dock. Back and forward walk your product history (`#p-<id>`).
3. On the bike, open **Find your fit**: move the height slider or pick a size. The frame redraws from the
   geometry table, and the chosen size flows into the buy panel.
4. On the socks, tap the comfort zones, use the shoe-size finder, and try the 3- and 5-packs.
5. On the tent, set the number of sleepers and your height on the floor plan.
6. Open **Why this layout** at the end of any page.

## Architecture

```
src/data/products.json      dataset (single source of truth)
src/data/types.ts           schema; `details` is a discriminated union per category
src/engine/dna.ts           product → 6 traits, derived from data only
src/engine/archetypes.ts    4 archetypes (theme, type, motion, generic modules) + ordered rules
src/engine/profiles.ts      optional category profiles that refine an archetype
src/engine/moduleRules.ts   data each module needs; unsupported modules are dropped (and reported)
src/engine/compose.ts       product → Composition { theme, motion, hero layout, modules, trace }
src/modules/*               reusable adaptive modules (hero ×4 layouts, buy panel, specs, features…)
src/categories/<cat>/*      category modules + illustrations (code-split per category)
src/shell/*                 header, landing, discovery, dock, stage orchestrator, sweep, cart
```

Design rationale is in [DESIGN.md](DESIGN.md).

### Adding a category

1. Add products to `src/data/products.json`. The page renders straight away from its archetype.
2. Optionally, add a profile in `src/engine/profiles.ts` (theme overrides, motion, module order, kicker).
3. Optionally, add:
   - modules in `src/categories/<cat>/modules.tsx`
   - a data rule in `moduleRules.ts`
   - a `details` type in `types.ts`
   - an illustration case in `src/modules/ProductArt.tsx`

## Data

`src/data/products.json` is a **sample dataset**. Product names use Decathlon brands, but the numbers
(geometry, prices, ratings, compositions, water columns…) are **placeholders, not official
specifications**. The UI shows a "Sample data" badge and a footer note while `_meta.status` is `"sample"`.
To use real data, replace the file with one in the same schema and set `_meta.status` to `"official"`.

Illustrations are SVGs drawn from the data: the bike from its geometry, the midsole from stack heights,
and the tent plan from its floor size. No photography is required.

## Quality

- Strict TypeScript, clean `tsc -b`.
- axe-core (WCAG 2.1 A/AA + best practice) on all five products at 390 px and 1440 px: no violations.
- No horizontal overflow on mobile or desktop.
- Category modules are code-split and preloaded when the browser is idle.

## Disclaimer

This is an independent design concept. It is not affiliated with or endorsed by Decathlon. Brand names
are used only to illustrate the idea.
