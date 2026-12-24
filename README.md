# Flutterly — Your digital side, sorted.

The site of **Flutterly Ltd**, the one-person studio of **Anoop Jose**
(Reading, UK) for **websites, apps, IT support, social media and SEO**,
with a specialism in accessible healthcare websites.

The marketing pages share the original butterfly logo, interactive 3D electronics,
graphite type and pale lavender backgrounds. See [Design context](./DESIGN.md) for the
scope of the shared styles. Case-study pages (`/projects/*`)
keep the light ["Porcelain" system](./docs/DESIGN-SYSTEM.md) for their
content inside the Flutterly bar and footer (`ProductShell`), and five
fictional sample sites under `/demo/*` each carry their own
sector-specific scope.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19**
- **Tailwind CSS v4** (token-driven `@theme`)
- **Three.js** for the studio objects, with a static WebP for every model
- **Framer Motion** (single `LazyMotion` provider, `m` components,
  reduced-motion aware)
- **Vitest** + Testing Library for tests, **Playwright** for the
  browser workflow and axe-core accessibility audit
- **Self-hosted fonts**: Bricolage Grotesque (variable weight),
  Instrument Serif and Cutive Mono, all SIL OFL, as woff2 in
  `src/fonts/`, for the marketing pages and the printed audit report;
  Caveat for the drag hint is bundled from Fontsource

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (typechecks too) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx vitest run` | Run the test suite |
| `npm run cms:validate` | Validate shipped demo content against the schemas |
| `npm run test:browser` | Headless-browser audit of every route (server on :3100) |
| `npm run test:a11y` | axe-core WCAG 2.2 A/AA audit of every route (server on :3100) |
| `npm run test:contrast` | Worst-case contrast of hero and closing-band text (server on :3100) |
| `node scripts/og-card.mjs` | Re-render the two social cards |

## Project structure & design system

See [`docs/index.md`](./docs/index.md) for the architecture overview,
[`DESIGN.md`](./DESIGN.md) for the studio and demo sites,
[`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md) for the Porcelain
tokens used by the case-study pages.

## Highlights

- **The instant audit**: paste a website address into the audit bar,
  press the arrow, and `/audit` fetches the page server-side, runs about
  sixty checks across seven areas (accessibility, speed, search,
  content, mobile, security, local presence), and renders a scored,
  prioritised report with a sales section keyed to the weakest areas and
  a prefilled email for the written follow-up. The engine lives in
  `src/lib/audit/` (see [`docs/AUDIT.md`](./docs/AUDIT.md)); the API is
  `GET /api/audit?url=…`, rate-limited, SSRF-guarded, nothing stored.
- **Homepage** visitors can jump straight to contact or work, filter
  projects by type, check a website, and meet the founder. All projects
  are present on first render.
- **3D objects** respond to dragging, clicks and keyboard input. Use Left
  and Right to rotate, Home to reset, and Enter or Space to change the
  display. The homepage pause button stops idle motion and the marquee.
  The studio works without WebGL. See `src/components/sorted/objects/`.
- **Navigation** keeps contact visible as the visitor scrolls. The site
  menu supports Escape and keyboard focus management.
- **Showcase tabs**: an accessible tablist of the five sample sites,
  each shown as a browser capture with its phone, a five-up picker row,
  and arrow-key navigation.
- **Accessibility as a feature**: WCAG 2.2 AA contrast on every pair,
  one `<h1>` per page, skip link, keyboard-operable menu and tabs,
  `prefers-reduced-motion` honoured everywhere, axe audited.
- **SEO**: per-route metadata, Person / Organization / Service / FAQ
  JSON-LD, sitemap and robots, shared constants in `src/lib/site.ts`.

© 2026 Flutterly Ltd.
