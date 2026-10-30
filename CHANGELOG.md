# Changelog — La Colonia Centro Integral de Escalada

All notable changes to the production codebase and architecture of **La Colonia CIE** (`site/`) are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), adhering to SemVer and project governance rules defined in `docs/sdd/sdd.md`.

---

## [Unreleased] — Wave 4: Package P5 (Static Page Assembly) — 2026-10-30

### Added
- **Static Pages (`site/src/pages/*.astro`)**: Complete static assembly of all 8 public routes:
  - `/` (`index.astro`), `/cursos` (`cursos.astro`), `/espacios` (`espacios.astro`), `/planes` (`planes.astro`), `/danza-aerea` (`danza-aerea.astro`), `/muro-movil` (`muro-movil.astro`), `/outdoor-store` (`outdoor-store.astro`), `/contacto` (`contacto.astro`).
  - Architecture decoupled from copy via Astro Content Collections: reads frontmatter and Markdown body from `src/content/pages/*.md` and FAQ items from `src/content/faq/*.yaml` via `getEntry()`.
  - Accessible layout hierarchy: single `<h1>` per route, skip-to-content link (`#contenido`), main landmark (`<main id="contenido">`), header banner (`<header role="banner">`), and footer landmark (`<footer role="contentinfo">`).
  - Internal linking matrix (`INTERNAL_LINKS`) rendered via accessible `<nav class="internal-links" aria-label="Enlaces relacionados">` ensuring zero orphan pages.
  - Conversion integration: Sticky floating WhatsApp action button (FAB) for mobile viewports alongside contextual inline CTAs targeting official number `+593 99 920 1024`.
  - Dynamic fact gating: `EquipoSeguridad.astro` evaluates `gear` facts as `unknown` and safely outputs zero bytes on `/espacios` (`R-D5` / `AC-07`); unconfirmed prices omitted, pending hours marked `"pendiente de confirmación"`.
- **Static Distribution Assets (`site/dist/`)**:
  - 8 pre-rendered HTML directories (`dist/<slug>/index.html`), `/robots.txt`, `/llms.txt`, and `/sitemap-index.xml`.
  - Optimized hero photography (`climber.jpg`) via `astro:assets` and 8 OpenGraph social share images (`/og/*.jpg`).
- **Testing & Verification**:
  - Added `site/tests/p5-pages.test.ts` (10/10 tests GREEN).
  - Workspace regression: **106/106 tests GREEN** across all 5 test suites.
  - Static diagnostics & build: `astro check` (0 errors, 0 warnings, 5 hints) and `astro build` (static generation complete with 0 errors).

### Architectural Decisions
- `ADR-P5-01`: Decoupled Static Route Architecture consuming Astro Content Collections.
- `ADR-P5-02`: Semantic Related Navigation Block powered by typed `INTERNAL_LINKS`.
- `ADR-P5-03`: Two-Tier Build and AST Adversarial Verification in Vitest.

---

## [0.3.0] — Wave 3A & 3B: Packages P2, P4 & P3 (Components, SEO & Content) — 2026-10-30

### Added
- **Component Library (`site/src/components/**`)**: Authored 12 reusable Astro components (`Header`, `Footer`, `Hero`, `Card`, `Faq`, `FactBlock`, `NapBlock`, `PriceTable`, `EquipoSeguridad`, `Gallery`, `WhatsAppCta`, `SeoHead`).
- **SEO & GEO Engine**:
  - `site/src/lib/seo.ts`: Canonical URL generation, Meta tags, and valid JSON-LD schemas (`WebSite`, `SportsActivityLocation`, `Organization`, `Course`, `Service`, `Store`, `FAQPage`, `BreadcrumbList`).
  - `site/src/data/links.ts`: Structured internal linking matrix connecting all 8 routes without orphan pages.
  - `site/public/robots.txt` and `site/src/pages/llms.txt.ts`: AI crawler directives and structured LLM summary endpoint excluding unconfirmed data.
- **Content Collections (`site/src/content/pages/*.md`)**: 8 production Markdown documents for public routes with strict frontmatter (`route`, `title`, `description`, `h1`, `ogImage`, `factBlock`).
- **FAQ Collections (`site/src/content/faq/*.yaml`)**: 8 YAML files containing 32 AEO items (35–70 words, direct answers first, dynamic fact gating via `requires[]`).
- **Dialect & Brand Protection**: Ecuadorian Spanish (`es-EC`) with natural tuteo, first-mention glossing `"pies de gato (zapatos de escalada)"`, zero banned vocabulary, zero legacy phone numbers.
- **Test Suites**:
  - `site/tests/p2-p4-components-seo.test.ts` (32/32 tests GREEN).
  - `site/tests/p3-copy-faq.test.ts` (29/29 tests GREEN).

### Architectural Decisions
- `ADR-P3-01`: Deterministic Frontmatter and YAML parsing in Node-based Vitest unit tests without auxiliary runtime dependencies.
- `ADR-P3-02`: Dual-tier FAQ `requires[]` schema guaranteeing >=3 unconditionally renderable items per page and >=1 conditional item bound to unknown facts.

---

## [0.2.0] — Wave 2: Package P1 (Data Contracts & Fact Engine) — 2026-10-30

### Added
- **Domain Typings (`site/src/data/types.ts`)**: Type contracts for NAP, hours, features, courses, pricing, gear, aerial dance, mobile wall, and `Fact<T>` wrapper (`confirmed`, `pending`, `unknown`).
- **Business Singleton (`site/src/data/business.ts`)**: Authoritative business facts model with explicit audit status and sources.
- **Missing Facts Report (`site/reports/missing-facts.json`)**: Automated cataloging of 46 `unknown` and 4 `pending` business data paths.
- **Core Libraries**:
  - `site/src/lib/facts.ts`: Deep-path traversal (`getFactByPath`), UI renderability verification (`isRenderable`), and JSON-LD schema qualification (`isSchemaEligible`).
  - `site/src/lib/whatsapp.ts`: Structured WhatsApp click-to-chat URL generator (`buildWhatsAppLink`) targeting official number `+593999201024`.
- **Content Collection Schemas (`site/src/content.config.ts`)**: Zod validation schemas for `pages` and `faq` collections.
- **Test Suite (`site/tests/p1-data-contracts.test.ts`)**: 30/30 tests GREEN.

---

## [0.1.0] — Wave 1: Package P0 (Scaffold & Design Tokens) — 2026-10-30

### Added
- **Astro 5 Static Workspace (`site/`)**: Configured with `output: 'static'`, strict TypeScript (`tsconfig.json`), and Vitest runner (`vitest.config.ts`).
- **Institutional Design Tokens (`site/src/styles/tokens.css`)**: Color palette (primary, accent, neutrals), typography scales, spacing scale, container widths, and elevation variables.
- **Base Layout (`site/src/layouts/BaseLayout.astro`)**: Root HTML structure with `lang="es-EC"`, meta charset, viewport, and CSS token links.
- **Edge Deployment Assets (`site/public/_headers`, `site/public/_redirects`)**: Security headers, cache policies, and canonical redirects for Cloudflare hosting.
- **Test Suite (`site/tests/p0-scaffold.test.ts`)**: 5/5 tests GREEN.

---

## [0.0.1] — Hotfix: Wireframe FAQ Extension — 2026-10-28

### Added
- Semantic `<details>/<summary>` FAQ component implemented in `wireframes/contacto.html` (`WF-FAQ-001`, commit `86aa8ba`).
