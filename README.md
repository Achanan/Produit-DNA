# Product DNA : la description produit caméléon

Réponse au défi Decathlon « Smart description » de la Nuit de l'Info 2026.
La page produit change de forme selon l'article et selon le visiteur.

| Page | Contenu |
|---|---|
| `index.html` | Accueil : les deux objets sur un carrousel 3D (`src/runway`) |
| `chaussettes.html` | Page des chaussettes : style doux, flou, formes rondes, mouvement lent |
| `velo.html` | Page du vélo gravel : style rapide, lignes de vitesse, formes tranchantes ; photos, taille, pièces, vitesses, atelier, terrain |
| `tente.html` | Page de la tente : l'heure change la lumière, montage, météo, place |

Elle se présente comme une salle du Musée des réussites 2006–2046, le sujet national.

> Prototype étudiant, pas un site officiel Decathlon.

## Réponse au défi

| Niveau | Ce qui est fait |
|---|---|
| 1. Géométrie variable | Chaussettes : lots et résistance. Vélo : géométrie, composants, stock par taille et atelier. |
| 2. Créativité UX | Guide des tailles, accessoires selon l'usage, seconde vie, mise en situation (terrain du vélo, court des chaussettes, météo de la tente). |
| 3. Accessibilité | Clavier, lecture épurée, écoute de la fiche, taille du texte, texte aéré, contraste, mode sombre. |
| 4. Personnalisation | IA Claude ou moteur local : contenu selon le niveau, phrase libre comprise, avis triés avec la raison. |

### IA du niveau 4

- **Claude** (`api/adapt.ts`) réécrit la fiche, choisit la taille et trie les avis. La clé reste sur le serveur. Claude ne reçoit que la fiche, le niveau et la phrase.
- **Moteur local** (`src/engine/personalize.ts`) : des règles, sans internet. Il sert sans clé, ou si l'IA ne répond pas.
- Rien n'est envoyé tant que le visiteur n'a pas coché « Utiliser l'IA Claude ».

Pour l'activer : copier `.env.example` en `.env`, y mettre la clé, puis relancer `npm run dev`. En ligne, il faut un hébergeur qui exécute `api/` (par exemple Vercel) avec la variable `ANTHROPIC_API_KEY`. Sur un hébergeur statique, seul le moteur local fonctionne. Fixez aussi une limite de dépense dans la Claude Console.

## Données

Les fichiers officiels sont dans `data/official/`. `npm run import:official` crée `src/data/official.json` et enregistre les 22 photos officielles dans `public/official/`.
Le site fonctionne donc sans internet.

- **Officiel :** photos, textes de la fiche, cotes du cadre, prix, tailles, stocks, note moyenne, matières, entretien et garantie des chaussettes et du vélo.
- **Page publique decathlonpro.fr :** chiffres et prix de la tente. Son image est un dessin.
- **Démonstration :** textes des avis, notes des sports, créneaux d'atelier et notes de terrain.
- **Imaginé :** les souvenirs de 2046.

## Tech stack

| Area | Tools |
|---|---|
| Framework | React 19, TypeScript (strict) |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties |
| Motion | Framer Motion |
| Icons | Lucide React |
| Fonts | Fontsource (Inter, Bricolage Grotesque, Barlow Condensed, JetBrains Mono) |
| Linting | oxlint |

One optional server function (`api/adapt.ts`, Anthropic SDK). No database or authentication.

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

## Architecture

```
src/data/products.json      dataset (single source of truth)
src/data/types.ts           schema; `details` is a discriminated union per category
src/engine/dna.ts           product → 6 traits, derived from data only
src/engine/archetypes.ts    3 archetypes (theme, type, motion, generic modules) + ordered rules
src/engine/profiles.ts      optional category profiles that refine an archetype
src/engine/moduleRules.ts   data each module needs; unsupported modules are dropped (and reported)
src/engine/compose.ts       product → Composition { theme, motion, hero layout, modules, trace }
src/modules/*               reusable adaptive modules (hero ×2 layouts, buy panel, specs, features…)
src/categories/<cat>/*      category modules (code-split per category)
src/shell/*                 header, landing, dock, comfort panel, product page (Stage), cart
```

### Adding a category

1. Add products to `src/data/products.json`. Copy `velo.html`, change `data-product`, then list the file in `vite.config.ts` and `src/lib/pages.ts`. The page renders from its archetype.
2. Optionally, add a profile in `src/engine/profiles.ts` (theme overrides, motion, module order, kicker).
3. Optionally, add:
   - modules in `src/categories/<cat>/modules.tsx`
   - a data rule in `moduleRules.ts`
   - a `details` type in `types.ts`

## Quality

- Strict TypeScript, clean `tsc -b`.
- axe-core (WCAG 2.1 A/AA + best practice) on both products at 390 px and 1440 px: no violations.
- No horizontal overflow on mobile or desktop.
- Category modules are code-split: each product page loads only its own.
