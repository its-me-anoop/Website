# Documentation

The site of Flutterly Ltd — the product studio of Anoop Jose. Built
with Next.js 16 (App Router), React 19 and Tailwind CSS v4. The
marketing pages (home, services, GP practices, care homes, packages,
free audit, accessibility, Clear Path, booking) run the "Kaleido"
language; case-study pages run the light "Porcelain" system.

## Contents

- [Design Language — "Kaleido"](./KALEIDO.md) — the marketing site: its
  idea, palette, type and shapes, the 3D engine and scenes, and the rules
  that keep them fast and accessible.
- [Design System — "Porcelain"](./DESIGN-SYSTEM.md) — tokens,
  primitives, motion, and accessibility rules for case-study pages.
- [Demo-site CMS](./CMS.md) — schema-validated content layer feeding
  the GP and care-home demos (`content/` + `src/lib/cms/`).
- [Instant website audit](./AUDIT.md) — the `/audit` engine: safe
  fetching, the seven check categories, scoring, the API route and the
  report UI.
- [Research](./research/) — NHS standards checklist, GP-website supplier
  comparison, exemplar analysis, and the Willowbrook gap analysis.

## Architecture at a glance

```
src/
├── app/
│   ├── layout.tsx          # Root layout: fonts, metadata, JSON-LD, skip link
│   ├── template.tsx        # Route transition wrapper
│   ├── page.tsx            # Homepage composition
│   ├── globals.css         # Design tokens + Tailwind theme + utilities
│   ├── sitemap.ts          # SEO sitemap
│   ├── robots.ts           # SEO robots
│   ├── gp-websites/        # GP practice sector page
│   ├── care-home-websites/ # Care home sector page
│   ├── packages/           # Packages page
│   ├── free-audit/         # Free website audit landing page
│   ├── audit/              # Instant audit report (?url=…&sector=…), noindex
│   ├── api/audit/          # GET /api/audit — runs the audit engine
│   ├── accessibility/      # Accessibility statement
│   └── projects/           # Case-study subpages (sipli, artling)
├── components/
│   ├── kaleido/            # 3D engine (engine/), scenes (scenes/) and
│   │                       # the homepage (home/)
│   ├── sorted/             # Marketing layout, ui and inner pages, audit
│   │                       # report + print;
│   │                       # layout/ProductShell frames the case-study pages
│   ├── ui/                 # Porcelain primitives (Button, LiftCard, …)
│   └── projects/           # Per-product landing UIs
├── fonts/                  # Self-hosted variable woff2 subsets
└── lib/
    ├── audit/              # Audit engine: url, guard, fetch, page, checks/, score, run
    ├── marketing/          # Marketing content model and audit link builders
    ├── site.ts             # Single source of truth for SEO/site constants
    └── utils.ts            # cn() class merger
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build (also typechecks) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx vitest run` | Unit/component tests |
| `npm run cms:validate` | Validate all shipped demo content against the schemas |
| `npm run test:browser` | Headless-browser audit of every route (server on :3100) |
| `npm run test:a11y` | axe-core WCAG 2.2 A/AA audit of every route (server on :3100) |

## SEO

- Per-route `metadata` (title template, description, canonical, OpenGraph,
  Twitter) plus Person / Organization / WebSite JSON-LD in the root layout,
  with `SoftwareApplication` JSON-LD on product pages.
- `sitemap.ts` and `robots.ts` generate `/sitemap.xml` and `/robots.txt`.
- Shared constants come from `src/lib/site.ts` so details never drift.
- The marketing fonts (Bricolage Grotesque, Instrument Serif, Cutive
  Mono) are self-hosted woff2 files in `src/fonts/` with no CDN
  dependency; case-study pages stay on
  zero-payload system stacks.
