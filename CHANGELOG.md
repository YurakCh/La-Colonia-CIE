# Changelog — La Colonia Centro Integral de Escalada

All notable changes to the production codebase and architecture of **La Colonia CIE** (`site/`) are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), adhering to SemVer and project governance rules defined in `docs/sdd/sdd.md`.

---

## [0.6.0] — Sprint v2 Wave 4: Package V2-P6 (QA, CI & Release Gates) — 2026-10-30

### Added
- **Standalone QA Verification Toolchain (`site/scripts/qa/*.mjs`)**:
  - `banned-words.mjs`: Scans `src/` and `dist/` enforcing zero banned Argentine terms, zero false safety claims, zero hyperbolic phrases, zero legacy phones, and zero commercial e-commerce terms (`carrito`, `checkout`, `comprar ahora`, `add to cart`) per `AC-02`, `AC-10`, and `AC-V2-15`.
  - `jsonld-validator.mjs`: Validates JSON-LD across all 8 static pages; verifies `ExerciseGym` with `SportingGoodsStore` department on `/tienda-escalada-quito` (zero Product/Offer); validates `BreadcrumbList` on all 7 non-home pages; ensures 1:1 synchronization with rendered FAQ summaries per `AC-05`, `AC-06`, `AC-15`, `AC-V2-04`, `AC-V2-05`.
  - `link-checker.mjs`: Validates 0 broken internal links, 0 generic anchor phrases, verified 301 permanent redirect `/outdoor-store` -> `/tienda-escalada-quito`, contextual in-gym store link in `/espacios`, and total eradication of legacy route hrefs per `AC-16`, `AC-V2-03`, `AC-V2-10`, `AC-V2-13`.
  - `axe-audit.mjs`: Audits WCAG 2.1 AA semantics, single `<h1>` per route, skip-link `#contenido`, landmark semantics, `lang="es-EC"`, image alt/width/height, non-LD client script budget (< 2048 bytes), rock-shape frames, card hover motion, and section color rhythm (>= 4 charcoal `.bg-dark` sections) per `AC-03`, `AC-04`, `AC-14`, `AC-18`, `AC-19`, `AC-V2-05`..`AC-V2-08`.
  - `lighthouse-ci.mjs`: Enforces Lighthouse budgets (CLS <= 0.1 on `/` and `/tienda-escalada-quito`), mobile performance payload (< 2 KB non-LD script), crawler readiness (`robots.txt` AI user-agents, 8-page `sitemap-0.xml`, clean `llms.txt`), and `@fontsource/urbanist` self-hosting (zero third-party Google Fonts CDN requests) per `AC-01`, `AC-12`, `AC-13`, `AC-V2-09`..`AC-V2-14`.
- **Integrated Quality Gate & Compliance Reporting Engine (`site/scripts/qa/run-ac-gates.ts`)**:
  - Evaluates and certifies all 35 acceptance criteria: 20 v1 baseline (`AC-01`..`AC-20`) and 15 v2 enhancements (`AC-V2-01`..`AC-V2-15`).
  - Emits machine-readable audit trail `site/reports/ac-compliance-report.json` with 100% pass telemetry (35/35 passing, 0 failed).
- **GitHub Actions CI Quality Pipeline (`.github/workflows/ci.yml`)**:
  - Comprehensive quality gates: checkout, Node 20 setup with npm cache, `npm ci`, static typecheck (`tsc --noEmit`), Astro diagnostics (`astro check`), static build (`astro build`), 5 standalone QA scripts, and full Vitest suite execution.
- **Testing & Regression Suite Expansion (`site/tests/p6-qa-gates.test.ts`)**:
  - Upgraded to 25 test cases covering all 35 ACs and standalone QA runners.
  - Full workspace regression: **167/167 tests GREEN** across all 6 test suites (`p0`, `p1`, `p2-p4`, `p3`, `p5`, `p6`).
  - Static diagnostics & build: `astro check` (0 errors, 0 warnings, 12 hints), `npm run build` (8 static HTML routes + assets generated with 0 errors).

---

## [0.5.0] — Sprint v2 Wave 3: Package V2-P5 (Page Assembly) — 2026-10-30

### Added
- **Physical Climbing Store Route (`site/src/pages/tienda-escalada-quito.astro`)**:
  - Implemented canonical climbing store page with `gymWithStoreSchema()`, `.store-features.bg-dark`, WhatsApp stock inquiry CTA (`ctx=store`), zero e-commerce cart/checkout interfaces.
  - Permanently deleted legacy route `site/src/pages/outdoor-store.astro`.
- **Visible Breadcrumb Navigation Landmark**:
  - Wired `<Breadcrumb />` landmark `<nav aria-label="Migas de pan">` across all 7 non-home pages; strictly omitted on root home `/`.
- **Visual Identity Rhythm Restoration**:
  - Restored wireframe section color rhythm classes (`.bg-dark`, `.bg-yellow`, `.bg-alt`) breaking the monochromatic grey pattern (>= 4 charcoal sections on site).
- **Photo Slot Contracts & CLS Shield**:
  - Integrated 11 photo slots from `PHOTO_SLOTS` with fixed aspect ratios (`4/5`, `4/3`, `16/9`); eager climber hero image on `/`; descriptive Spanish placeholders for unpopulated slots.
- **Cross-Domain Contextual Link**:
  - Connected `/espacios` to `/tienda-escalada-quito`.

---

## [0.4.5] — Sprint v2 Wave 2: Package V2-P3 (Copy & FAQ Migration) — 2026-10-30

### Added
- **Physical Pro-Shop Repositioning (`site/src/content/pages/tienda-escalada-quito.md`)**:
  - Replaces deprecated route `/outdoor-store` with canonical `/tienda-escalada-quito`.
  - Authored Ecuadorian Spanish copy strictly positioning the store as an in-gym pro-shop at Av. República N35-231 frente a Plaza de las Américas.
  - Zero e-commerce vocabulary enforced: no prices, no dollar signs, no online store/shipping terms (`AC-V2-11`).
  - Mandatory stock inquiry CTA: `"Consulta stock y talla en recepción o por WhatsApp"`.
  - Frontmatter constraints validated: title (52 chars, <=60 chars), h1 (61 chars), description (154 chars).
- **Physical Store FAQ (`site/src/content/faq/tienda-escalada-quito.yaml`)**:
  - 4 AEO direct-answer Q&A items (35–70 words each).
  - Dynamic fact gating via `requires: ['store.brands']` referencing `site/src/data/business.ts`.
- **Cross-Domain Contextual FAQ Injection (`site/src/content/faq/espacios.yaml`)**:
  - Injected item `donde-compro-pies-de-gato-quito` directing prospective climbers to the physical gym pro-shop.
- **Brand Eradication**:
  - 100% removal of legacy branding "Outdoor Store" across all markdown pages and FAQ collections (`AC-V2-13`).
  - Certified deletion of `outdoor-store.md` and `outdoor-store.yaml`.
- **Testing & Regression**:
  - `site/tests/p3-copy-faq.test.ts` expanded to **34/34 tests GREEN**.
  - Combined scoped regression across P0, P1, P2-P4 and P3: **132/132 tests GREEN**.

---

## [0.4.0] — Wave 4: Package P5 (Static Page Assembly) — 2026-10-30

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
