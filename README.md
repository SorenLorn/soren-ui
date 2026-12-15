# Soren UI

> A personal React component library site: browse live previews, read the source, copy the code.

[中文说明](./README.zh-CN.md) · [Repository](https://github.com/SorenLorn/soren-ui) · [Contributing](./CONTRIBUTING.md)

Soren UI is a small, self-built component library shipped together with the documentation site it lives in.
Every component is authored in this repo — no third-party UI kit — and the site is driven entirely by the
folder structure of `src/library`, so a new component shows up in the sidebar, the routes, the API table,
the source viewer and the copy buttons without touching any manifest.

---

## Features

| | |
| --- | --- |
| **Zero-config registry** | `import.meta.glob` scans `src/library/**` at build time. Add files, get a page. |
| **Live examples** | Every example under `examples/` is a real, runnable ES module rendered in an isolated stage. |
| **Source viewer** | File tabs per component (examples → component → styles), a React / Vue framework switch, syntax highlighting and usage-snippet focus. |
| **Copy to clipboard** | "Copy usage" and source "Copy" follow the selected framework (React TSX or Vue SFC). React copies `imports + JSX` for stateless examples and the whole file when hooks are involved. |
| **API tables** | `meta.js` supplies name, description, status, `props` and `related`, rendered as a typed prop table. |
| **Instant search** | Filter components by name, category or description with `Ctrl / ⌘ + K`. |
| **Dark first** | Dark theme by default, light theme available; toggle with the navbar button or press `D` / `T`. |
| **Responsive shell** | Fixed navbar, collapsible sidebar, mobile category drawer, table-of-contents anchors. |

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 |
| Build | Vite 5 (`@vitejs/plugin-react`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + hand-written CSS design tokens |
| Routing | React Router DOM 6 (SPA) |
| Theming | `next-themes` via a thin `ColorModeProvider` wrapper |
| Icons | `lucide-react` |
| WebGL | `ogl` (background effects) |
| Typeface | Geist Sans / Geist Mono (self-hosted via the `geist` package) |

## Quick Start

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production bundle in dist/
npm run preview   # serve the production build locally
```

## Project Structure

```text
src/
  library/                      # the component library itself — the single source of truth
    categories.js               # category display name / description / order
    registry.js                 # automatic registration (import.meta.glob)
    popularity.js               # homepage showcase order (weight = "usage", descending)
    sources.js                  # component provenance registry (third-party origin / derived work)
    numbers.js                  # stable component numbers (category prefix + 3-digit sequence)
    popular.js                  # lazy loader used by the homepage showcase
    usage.js                    # extracts the usage snippet + builds copy text
    _shared/                    # shared modules (texture presets, the liquid-glass implementation); `_`-prefixed dirs are not registered
    buttons/button/             # <category>/<component>/
      Button.jsx                # component source (primary tab in the code viewer)
      Button.css                # optional styles (extra tab in the code viewer)
      examples/basic.jsx        # one file = one example = one copyable snippet
      preview.jsx               # homepage thumbnail (renders the component only)
      meta.js                   # name / description / status / API (props) / related
  site/                         # site shell: navbar, sidebar, search, docs pages
    config.js                   # brand name, GitHub URL, route paths
    pages/                      # Home / Category / Component / Docs / Tools / 404
    doc/                        # DemoSection, SourcePanel, ApiTable, DocToc
  theme/color-mode.jsx          # ThemeProvider wrapper (dark by default)
  css/                          # design tokens (variables.css) + site styles (soren.css)
  assets/                       # fonts, icons
public/
  leibox/                       # compressed posters used as homepage thumbnails for LeiBox components
  posters/                      # static thumbnails generated for first-party components
  media/                        # tracked runtime media: extracted inline assets, spider-music artwork, upload tile
```

## Anatomy of a Component

A component folder may contain any of the following. Only the first item is required.

| File | Required | Purpose |
| --- | --- | --- |
| `<Name>.jsx` / `<Name>.tsx` | yes | Component source, shown first in the code viewer. |
| `<Name>.css` | no | Stylesheet, shown as an extra tab next to the source. |
| `<Name>.ts` | no | Plain TypeScript helper (e.g. an image pipeline) imported by the component, shown as its own source tab. |
| `examples/*.jsx` | no | Runnable example. The file name becomes the example title. Default export required. |
| `preview.jsx` | no | Thumbnail for the homepage showcase; must render the component on its own. |
| `meta.js` | no | Display name, description, status, `since`, `props`, `related` — falls back to the folder name. |
| `demo.jsx` / `demo.tsx` | no | Optional demo module used when no `examples/` are present. |

Folders or files whose names start with `_` or `.` are ignored, which makes them a good home for internal
sub-components and helpers.

### `meta.js` shape

```js
export default {
  name: 'Button',
  description: 'Four visual variants, three sizes, icons, loading and disabled states.',
  icon: 'MousePointerClick', // lucide icon name
  status: 'stable',          // 'stable' | 'beta' | 'deprecated'
  since: '2026-11',
  related: ['inputs/text-input'],
  // optional: provenance, merged field-by-field with src/library/sources.js (meta wins)
  source: { url: 'https://reactbits.dev/components/holo-card', derived: true },
  // optional: rendered as an "Interactions" block on the component page
  notes: [{ title: 'Copy', text: 'What it does, when it triggers, and how it links to other controls.' }],
  props: [
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'ghost' | 'outline'",
      default: "'primary'",
      description: 'Visual variant'
    }
  ]
};
```

### Example contract

```jsx
import Button from '../Button';

export default function ButtonBasic() {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
    </div>
  );
}
```

The example must export a default React component and return its JSX inside `return ( … )` —
that range is what the source viewer highlights and what "Copy usage" extracts.

## Component Provenance

Some components come from [React Bits](https://reactbits.dev/get-started/index) or [LeiBox](https://leibox.pantoria.cn/),
or are reworked from them, so the component page shows a source link in the top-right corner of the demo stage.

- Register them in `src/library/sources.js`, keyed by `<category slug>/<component slug>`:
  `name` (defaults to React Bits, use `LeiBox` for that catalogue), `url` (must be http / https), `derived`
  (reworked or not) and an optional `note` that is appended to the tooltip.
- A component can also declare `source` in its own `meta.js`. Fields are merged one by one and `meta.source` wins,
  which makes per-component overrides cheap.
- Only registered components render the pill (`src/site/doc/ProvenanceLink.jsx`); anything unregistered counts as a
  first-party component and shows no origin marker at all.
- The link is always `target="_blank"` with `rel="noopener noreferrer"`, its visible text spells out
  "<source> · Derived" (or "From"), and `title` / `aria-label` add the "opens the source page in a new tab" wording.
  It is keyboard focusable and keeps a click target of at least 26px.

## LeiBox Import

98 components from [LeiBox](https://leibox.pantoria.cn/) live under the same `<category>/<component>/` layout and are
registered in `sources.js` with `name: 'LeiBox'` and the docs URL of that component.

- Every folder keeps the files shipped upstream: `<Name>.tsx`, `<Name>Engine.js`, `<Name>Engine.d.ts`. The engine
  mounts into a shadow-DOM surface, so the component stays self-contained; the shared `motion-runtime.ts` lives once at
  `src/library/_shared/motion-runtime.ts` instead of being duplicated in 76 folders.
- Large inline base64 assets inside the engines (album covers, portraits, fonts) were extracted to
  `public/media/inline/` and referenced by URL, so engine chunks parse as logic rather than megabytes of base64.
- `examples/basic.tsx` wraps the component in a small `Stage`: on desktop the stage is laid out at the 1200px design
  width and scaled down to the container, on narrow viewports it falls back to the real width.
- The 22 liquid-glass components share one implementation at `src/library/_shared/liquid-glass/`; their folders only
  hold `Entry.tsx`, `meta.js` and `examples/basic.tsx`.
- Thumbnails use compressed posters from `public/leibox/<slug>.webp` instead of mounting dozens of Canvas / WebGL
  instances on listing pages. Each detail page still runs the live component.
- `motion-runtime.ts` is skipped by the code viewer (`SKIP_FILES` in `registry.js`).
- Two packages (`otp-verification`, `share-invite`) reference internal modules that upstream does not ship, and ten
  page-level effects (`ascii-object`, `asciify`, `frost`, `glass`, `glass-object`, `glyph-rain`, `liquid-object`,
  `orbit-not-found`, `particle-object`, `particle-scroll`) expose no standalone React package, so those are not imported.
- Extra dependencies: `gsap`, `three`, `@base-ui/react`, `@ui-sdk/react`, `@hugeicons/*`, `@radix-ui/react-slider`,
  `@fortawesome/*`, `border-beam`, `bot-avatars`, `thinking-orbs`, `voice-glow`, `metal-fx`,
  `react-circular-progressbar`, `clsx`, `tailwind-merge`; npm aliases map `deep-agent-base-ui` → `@base-ui/react`,
  `deep-agent-lucide` → `lucide-react` and `hanging-gallery-three` → `three`.


## Component Numbers

Every component has a stable, unique number: a three-letter category prefix plus a three-digit sequence, e.g.
`CRD-008`. The single source of truth is `src/library/numbers.js`; the number is shown on the component header,
gallery cards, sidebar, search results, related cards and the prev/next pager.

- Prefixes: SCG, BTN, CRD, INP, BGD, GAL, OVL, FBK, TRN, TXT, EFX, EDT. Each category owns its own `001–999`
  range, so numbers can never collide across categories.
- The initial set is numbered by display name inside its category. From then on the map is append-only: a new
  component takes the next free number in its category; numbers are never reordered or reused, and a removed
  component's number is retired (gaps are allowed).
- Renaming a component or moving its folder keeps the number. A new category needs a 3-letter prefix in
  `NUMBER_PREFIX` before its first number.
- `npm run check:numbers` validates coverage, duplicates, prefix format and the `001–999` range against the folders
  on disk. In development, the registry also warns when a number is missing or duplicated.

## Performance

Targets for the production build (measured at 1440×1000, Chrome, software renderer):

| Metric | Target | Current |
| --- | --- | --- |
| Initial JS | < 500 KB raw / < 150 KB gzip | ~443 KB / ~134 KB |
| FCP / LCP | < 500 ms / < 1 s | ~210 ms / ~390 ms |
| Main-thread long tasks on first load | no task > 100 ms | ~58 ms max |
| Source expand / tab switch | < 100 ms unthrottled | ~21 ms / ~35 ms (4× CPU: ~70 ms / 100–170 ms) |
| Route switch, first paint | < 100 ms | ~15–30 ms; demo ready ~0.36 s |

How it is achieved:

- **Sources on demand**: component sources, example sources and Vue SFCs (`VUE_SOURCES`) use lazy `?raw` globs
  instead of eagerly embedding every file. `SourcePanel` loads the selected file, caches it in a `WeakMap`, and
  prefetches on hover / idle; `CodeBlock` tokenizes with `useDeferredValue` and keeps the last 24 highlighted files
  in an LRU cache. Usage snippets are derived only when copying or highlighting. Switching the framework selector
  between React and Vue swaps the file tabs, code block and copy payload without a page reload.
- **Static thumbnails**: every component has `meta.poster` (LeiBox posters or generated stills), so listing pages
  never mount Canvas / WebGL previews. Gallery images use `loading="lazy"`, `decoding="async"` and the first row is
  `fetchPriority="high"`.
- **Viewport-gated live previews**: components without a poster mount only when they approach the viewport, and are
  deferred to `requestIdleCallback` so route transitions paint first.
- **Intent prefetch**: hovering or focusing a gallery card, sidebar item, search result or related card warms that
  component's example module; route changes also reset scroll and play a 160 ms compositor-only fade.
- **Lean payload**: engine base64 images/fonts are external files in `public/media/inline/`, unused `preview.*` files
  were removed, the shared `motion-runtime.ts` is stored once, and 340 MB of upstream demo media was removed from
  `public/` so production builds stay small.
- `content-visibility: auto` on gallery cards skips layout/paint for offscreen rows; the broken hardcoded font
  preloads were removed (Vite already emits hashed font URLs from `fonts.css`).

## Accessibility & Resilience

- Route-level and per-demo `ErrorBoundary` instances catch failed chunks / render errors and offer retry or reload,
  so a broken example no longer blanks the whole page.
- The search dialog uses a labelled `combobox` + `listbox` with `aria-activedescendant`, an `aria-live` result count,
  a Tab focus trap, and focus restoration to the trigger on close.
- A "Skip to main content" link is the first focusable element; after client-side navigation the new page's `<h1>`
  receives focus (`tabindex="-1"`) so screen readers announce the change.
- On narrow screens each demo shows a "放大演示" toggle and a hint; the stage zooms in with internal scrolling instead
  of duplicating the engine or overflowing the page.

## Adding a Component

1. Create `src/library/<category>/<component>/`, e.g. `src/library/buttons/button/`.
2. Drop the component file (and optional stylesheet) in — file tabs are generated from file names.
3. Add runnable examples under `examples/`; each file is one example and one snippet.
4. Add `meta.js` to control the display name, description, API table and related components. Include
   `poster: '/posters/<slug>.webp'` (or `/leibox/...`) so listing pages stay image-only.
5. (Optional) Add an entry in `src/library/popularity.js` to feature it on the homepage. A `preview.jsx` is only
   needed when no poster is supplied.
6. Claim the next free number for its category in `src/library/numbers.js`.
7. Generate its Vue files with `npm run generate:vue` (fetches upstream Vue SFCs for LeiBox components; falls back to
   a generic wrapper or placeholder for first-party ones).
8. Run `npm run verify` (numbers + assets + Vue check + lint + tests + production build).

Nothing else to register: the sidebar, routes, demo area, API table, code viewer and copy buttons all
pick the component up automatically.

## Adding a Category

1. Create a folder with the desired slug under `src/library/`, e.g. `src/library/toggles/`.
2. Components inside it are discovered automatically; the category name is derived from the folder name.
3. To set a proper display name, description and ordering, append an entry to `CATEGORY_META` in
   `src/library/categories.js`:

```js
export const CATEGORY_META = [
  { slug: 'buttons', name: 'Buttons', description: 'Actions and triggers.' }
];
```

Categories that are not listed there still appear, sorted after the registered ones.

## Routing

| Path | Page |
| --- | --- |
| `/` | Landing page: hero, category overview, popular component gallery |
| `/c` | Redirects to the first category |
| `/c/:category` | Category index with every component in that category |
| `/c/:category/:component` | Component page: examples, API, source, related |
| `/docs` | In-app documentation (folder conventions) |
| `/tools` | Placeholder for personal utilities |
| `*` | 404 |

Deep links: `#code=<file>` opens the code viewer on a specific file, `?example=<slug>` selects an example.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` / `⌘` + `K` | Open or close component search |
| `D` / `T` | Toggle dark / light theme |
| `↑` `↓` `Enter` `Esc` | Navigate and dismiss the search dialog |

## Theming

Themes are applied through the `data-theme` attribute on `<html>` (`dark` or `light`) and persisted in
`localStorage` under `soren-ui-theme`. Design tokens live in `src/css/variables.css` — change
`--bg-body`, `--bg-card`, `--color-primary`, radii or shadows there and the whole site follows.

```css
:root {
  --bg-body: #0f0f0f;
  --bg-card: #1a1a1a;
  --color-primary: #7c5cff;
  --radius-md: 10px;
}
```

A tiny inline script in `index.html` applies the stored theme before first paint to avoid a flash.

## Deployment

`npm run build` emits a static SPA into `dist/`. It can be served by any static host; the repo also ships a
Cloudflare Workers static-assets config (`wrangler.jsonc`) that serves `dist/` with SPA fallback:

```bash
npm run build
npx wrangler deploy
```

Because routing is client-side, configure the host to rewrite unknown paths to `index.html`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 with HMR |
| `npm run generate:sitemap` | Regenerate `public/sitemap.xml` and the `robots.txt` sitemap line |
| `npm run generate:vue` | Generate `vue/<Name>.vue` and `vue/basic.vue` for components (network fetch for LeiBox Vue SFCs) |
| `npm run build` | Production build into `dist/` (runs `generate:sitemap` first) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint over first-party site code, registry utilities, tests and scripts |
| `npm test` | Node's built-in test runner for the pure utilities |
| `npm run check:numbers` | Validate component number coverage, duplicates and prefix format |
| `npm run check:assets` | Verify every `/media`, `/leibox`, `/posters` reference exists under `public/` |
| `npm run check:vue` | Verify every component has a Vue SFC and `vue/basic.vue` example |
| `npm run verify` | Run all checks, lint, tests and a production build |

CI (`.github/workflows/ci.yml`) runs `npm run verify` on pushes to `main` and on pull requests. Vendor code is split
into `vendor-react`, `vendor-router` and `vendor-icons` chunks for long-term caching.

## Deployment & SEO

Set the deployment origin in `SITE.siteUrl` (`src/site/config.js`) or via the `SITE_URL` environment variable; it is
used for canonical URLs, Open Graph / Twitter tags and `sitemap.xml`. The default value is a placeholder
(`https://soren-ui.example.com`) — replace it before deploying. `usePageMeta` updates per-route metadata in the
browser, and `index.html` ships static fallback tags for crawlers that do not execute JavaScript.

## Components at a Glance

| Category | Component | Notes |
| --- | --- | --- |
| Segmented Controls | `Segmented Control` | Sliding-highlight switcher; controlled or uncontrolled, three sizes, full width |
| Segmented Controls | `Category` | iOS-style frosted segmented control with equal-width thumb, arrow-key navigation and light/dark adaptation |
| Buttons | `Button` | Four variants, three sizes, icons, loading and disabled states |
| Buttons | `Icon Button` | Icon-only button with a required accessible label, three variants |
| Buttons | `Generate Button` | Dark pill that turns into a purple gradient on hover, click ripples from the pointer and optional WebAudio blips |
| Buttons | `Jelly Button` | Liquid-glass capsule: hover scale and a squashed-on-press jelly rebound, glass needs a colorful backdrop |
| Buttons | `Radial Button` | Core button blooming into four petal actions, with pointer magnetism, hover push-away and keyboard open/close |
| Cards | `Card` | Content container with media, title, description, footer and optional hover lift |
| Cards | `Metric Card` | Metric value + unit + delta badge, built with TSX and Tailwind |
| Cards | `Holo Card` | WebGL holographic foil card: 12 presets, pointer tilt, flip support, a static fallback and an in-page playground for swapping images and tuning the foil |
| Cards | `Wisteria Folder` | Night-glass folder scene: procedural wisteria clusters, fanned file cards, drop-to-add files and long-press wind |
| Inputs | `Text Input` | Single-line input with label, hint, error state and affix icons |
| Inputs | `Emit Speed Control` | Emission-rate panel: four presets plus a continuous slider, with readout, pulse and tick feedback |
| Inputs | `Media Dock` | Controlled media library panel: thumbnail grid that turns into a marquee, with add, remove and clear |
| Inputs | `Image Uploader` | Controlled base-image panel: click or drop to replace, scale slider and one-click reset |
| Backgrounds | `Smoke Field` | WebGL volumetric smoke: fluid solver, two parallax layers, cursor stirring and adjustable emission |
| Backgrounds | `Galaxy` | Pure WebGL2 starfield: layered stars, twinkle, mouse repulsion, intro animation and a static fallback |
| Backgrounds | `Micro Slats` | Holographic louver field: thousands of slats driven by a noise field, four presets, cursor swirl |
| Backgrounds | `Halftone Reveal` | WebGL halftone print: dots or lines, mono / duotone / CMYK separation, cursor reveal with lingering trail |
| Galleries | `Drift Wall` | Endless perspective image wall with counter-drifting columns, hover lift and 1:1 vertical drag with inertia |
| Galleries | `Sphere Gallery` | 3D sphere gallery: fibonacci distribution, depth fade/blur, breathing rotation, drag and wheel zoom |

## Contributing

Bug reports, fixes and component improvements are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md).
For a new component, follow the structure above and make sure `npm run build` passes.

## License

Released under the MIT + Commons Clause license. See [LICENSE.md](./LICENSE.md) for the full text.
