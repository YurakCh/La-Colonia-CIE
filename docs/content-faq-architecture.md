# Wave 3B Architecture Blueprint: Package P3 — Copy & FAQ Content Collections

| Field | Value |
|---|---|
| **Document ID** | `docs/content-faq-architecture.md` |
| **Pod / Wave** | `Pod Content & FAQ` (`chat-mvuocyrt`) — Wave 3B (`P3: Copy & FAQ`) |
| **Gate 1 Status** | APPROVED by Sovereign Authority Yurak Chalen via `docs/sdd/sdd.md` v1.0 & `IPC 022` |
| **Normative Precedence** | (1) `docs/sdd/sdd.md` §1.3 `OD-01`..`OD-09` → (2) `docs/copy-guide.md` → (3) `.agents/rules/brand-rules.md` → (4) `docs/seo-plan.md` → (5) `decisions.md` |

---

## 1. Executive Summary & Domain Scope

### 1.1 Architectural Topology & Runtime Strategy
Package P3 (`Copy & FAQ`) provides the static content layer for all 8 public routes of *La Colonia — Centro Integral de Escalada* (`es-EC`, Quito, Ecuador). Content is decoupled into two Astro Content Collections defined in `site/src/content.config.ts`:
1. **`pages` collection (`site/src/content/pages/<slug>.md`)**: 8 Markdown documents containing YAML frontmatter validated by `pageFrontmatterSchema` (`route`, `title`, `description`, `h1`, `ogImage`, `factBlock`) and structured Ecuadorian-Spanish (`es-EC`) body copy sections.
2. **`faq` collection (`site/src/content/faq/<slug>.yaml`)**: 8 YAML documents validated by `faqCollectionSchema` (`route`, `headingId`, `items[]`), supplying Answer Engine Optimization (AEO) direct-answer-first Q&As with optional `requires: string[]` dot-path bindings into `site/src/data/business.ts`.

All files are evaluated purely at build time (`output: 'static'`). Unconfirmed (`unknown`) facts in `site/src/data/business.ts` are strictly guarded via `requires[]` in FAQ items so that `resolveFaq(items, business)` deterministically drops any FAQ item referencing an `unknown` fact (`R-D2`, `R-D6`, `AC-09`, `AC-15`), while at least 3 base FAQ items per page rely only on renderable (`confirmed` or `pending`) facts or require no external fact bindings.

### 1.2 Exclusive File & Route Ownership Boundaries (`DOMAIN BOUNDARY ENFORCEMENT`)

- **Allowed Paths (Exclusive Pod Lock for Wave 3B):**
  - `docs/content-faq-architecture.md` (Architect)
  - `site/tests/p3-copy-faq.test.ts` (Test-Writer)
  - `site/src/content/pages/index.md` (Executor)
  - `site/src/content/pages/cursos.md` (Executor)
  - `site/src/content/pages/espacios.md` (Executor)
  - `site/src/content/pages/planes.md` (Executor)
  - `site/src/content/pages/danza-aerea.md` (Executor)
  - `site/src/content/pages/muro-movil.md` (Executor)
  - `site/src/content/pages/outdoor-store.md` (Executor)
  - `site/src/content/pages/contacto.md` (Executor)
  - `site/src/content/faq/index.yaml` (Executor)
  - `site/src/content/faq/cursos.yaml` (Executor)
  - `site/src/content/faq/espacios.yaml` (Executor)
  - `site/src/content/faq/planes.yaml` (Executor)
  - `site/src/content/faq/danza-aerea.yaml` (Executor)
  - `site/src/content/faq/muro-movil.yaml` (Executor)
  - `site/src/content/faq/outdoor-store.yaml` (Executor)
  - `site/src/content/faq/contacto.yaml` (Executor)

- **Forbidden Paths (Read-Only or Owned by Parallel Pod `Core Web`):**
  - `site/src/content.config.ts`, `site/src/data/**`, `site/src/lib/**`, `site/src/components/**`, `site/src/pages/**`, `site/public/**`, `site/package.json`
  - `site/tests/p0-scaffold.test.ts`, `site/tests/p1-data-contracts.test.ts`, `site/tests/p2-p4-components-seo.test.ts`
  - `wireframes/**`, `wireframes copy/**`, `Brand-docs-do-not-upload-anywhere/**`

- **Parallel Pod Test Execution Rule:**
  Because `Pod Core Web` runs concurrently on `tests/p2-p4-components-seo.test.ts`, all Vitest runs in this Pod MUST use:
  - Target suite only: `cd site && npx vitest run tests/p3-copy-faq.test.ts`
  - Full Pod regression: `cd site && npx vitest run --exclude tests/p2-p4-components-seo.test.ts`

---

## 2. Data Models, Schemas & Storage Contracts

No relational database or SQL migrations exist (`SDD §1.4 X1`). Storage is strictly static filesystem collections under `site/src/content/` validated by `site/src/content.config.ts`:

### 2.1 `pages` Collection Contract (`site/src/content/pages/<slug>.md`)
Validated by `pageFrontmatterSchema`:
```ts
export const ROUTE_ENUM = [
  '/',
  '/cursos',
  '/espacios',
  '/planes',
  '/danza-aerea',
  '/muro-movil',
  '/outdoor-store',
  '/contacto',
] as const;

export const pageFrontmatterSchema = z.object({
  route: z.enum(ROUTE_ENUM),
  title: z.string().min(10).max(60),
  description: z.string().min(120).max(160),
  h1: z.string().min(5),
  ogImage: z.string().min(1),
  factBlock: z.string().min(20),
});
```

#### Exact 8-Page Slug & Metadata Specification Table
Every `.md` file in `site/src/content/pages/` MUST use these exact slugs, routes, `ogImage` paths, and primary keyword targets (`SDD §3.5`, `R-S1`, `R-S7`, `R-C8`, `AC-14`):

| File (`site/src/content/pages/`) | `route` | `ogImage` | Primary Keyword Requirement in `title` & `h1` | `factBlock` Contract (`R-C8`) |
|---|---|---|---|---|
| `index.md` | `'/'` | `'/og/index.jpg'` | `escalada` + `Quito` (e.g. `Escalada en Quito \| La Colonia Gimnasio de Escalada`) | 2–3 sentences, includes `"La Colonia Centro Integral de Escalada"` or `"La Colonia CIE"`, `"Quito"`, `"frente a Plaza de las Américas"`, and confirmed facts (`muro de cuerda`, `boulder`, `autoaseguro`). Zero `unknown` metrics (do NOT state `18 m` or unconfirmed day pass prices in `factBlock`). |
| `cursos.md` | `'/cursos'` | `'/og/cursos.jpg'` | `clases de escalada` or `cursos de escalada` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, kids age `5 a 15 años`, adults `16+`, `8 a 12 clases` per month, `equipo certificado Petzl`, `salida a roca natural`. |
| `espacios.md` | `'/espacios'` | `'/og/espacios.jpg'` | `muro de escalada` / `boulder` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed zones (`muro de cuerda`, `autoaseguro`, `zona de boulder`, `zona de entrenamiento`). Zero mention of unconfirmed `18 m` height, `slackline`, or `restaurante`. |
| `planes.md` | `'/planes'` | `'/og/planes.jpg'` | `planes` / `precios` + `escalada` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, `pase diario` (referencing `muro de cuerda`, `autoaseguro`, and `boulder`), monthly courses, and WhatsApp transfer booking flow. |
| `danza-aerea.md` | `'/danza-aerea'` | `'/og/danza-aerea.jpg'` | `danza aérea` / `telas aéreas` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed disciplines (`telas` y `lira`), and `clase de prueba` availability via WhatsApp. |
| `muro-movil.md` | `'/muro-movil'` | `'/og/muro-movil.jpg'` | `muro de escalada móvil` / `team building` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, mobile climbing wall rental for corporate `team building`, schools, and events with quotation via WhatsApp. |
| `outdoor-store.md` | `'/outdoor-store'` | `'/og/outdoor-store.jpg'` | `pies de gato` / `tienda de montaña` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed store categories (`pies de gato (zapatos de escalada)`, `magnesio`, `arneses`, `cuerdas y mosquetones`). |
| `contacto.md` | `'/contacto'` | `'/og/contacto.jpg'` | `contacto` / `horarios` / `WhatsApp` + `La Colonia` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas"`, and official WhatsApp `+593 99 920 1024`. |

#### Frontmatter & Body Structural Rules for `pages/*.md`
1. **Uniqueness (`R-S1`, `AC-14`):** All 8 `title`, `description`, and `h1` values MUST be 100% unique across the 8 files.
2. **Length Constraints (`R-S1`, `AC-14`):**
   - `title.length`: `>= 10` and `<= 60` characters.
   - `description.length`: `>= 120` and `<= 160` characters.
   - `h1.length`: `>= 5` characters; MUST NOT use `<h1>` (`# `) in the Markdown body (only `## ` and `### ` headings in body copy to respect `A-02` single `<h1>` per page).
3. **`factBlock` Sentence Count (`R-C8`):** Must contain 2 to 3 declarative sentences (ending in `.`), include `"La Colonia Centro Integral de Escalada"` or `"La Colonia CIE"`, `"Quito"`, and `"frente a Plaza de las Américas"`, and contain zero `unknown` facts.
4. **Markdown Body Copy:**
   - Must contain at least 2 `## ` (`<h2>`) sections per page with rich, helpful Ecuadorian Spanish copy aligned with `docs/copy-guide.md` §4 and `docs/sdd/sdd.md` §2.2.
   - First mention of `pies de gato` in `cursos.md`, `espacios.md`, and `outdoor-store.md` (frontmatter `factBlock` or body) MUST use the exact glossed form `"pies de gato (zapatos de escalada)"` (`OD-06`, `R-C2`).
   - Whenever `pending` facts are mentioned in prose (such as hours `L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00` or course prices `$90`, `$110`, `$25`), they MUST include the explicit visible note `"pendiente de confirmación"` (`R-D7`, `AC-06`).
   - Unconfirmed (`unknown`) facts (e.g., `18 m` wall height, `$7`/`$7.50`/`$10` day pass or first-visit prices, `$5` Friday price, `$8` family promo price, `10%` discount, specific gear renewal dates) MUST NOT appear in the `.md` files (`R-D2`, `R-D4`, `AC-09`).

---

### 2.2 `faq` Collection Contract (`site/src/content/faq/<slug>.yaml`)
Validated by `faqCollectionSchema`:
```ts
export const faqItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  q: z.string().min(5),
  a: z.string().min(20),
  requires: z.array(z.string().min(1)).optional(),
});

export const faqCollectionSchema = z.object({
  route: z.enum(ROUTE_ENUM),
  headingId: z.string().min(1).default('faq-title'),
  items: z.array(faqItemSchema).min(1),
});
```

#### Structural & AEO Rules for `faq/*.yaml`
1. **1-to-1 Slug & Route Mapping:** The 8 YAML files (`index.yaml`, `cursos.yaml`, `espacios.yaml`, `planes.yaml`, `danza-aerea.yaml`, `muro-movil.yaml`, `outdoor-store.yaml`, `contacto.yaml`) map 1-to-1 to the 8 routes in `ROUTE_ENUM`.
2. **`headingId`:** Set to `'faq-title'` on every file.
3. **Item Count & `requires[]` Filtering Contract (`R-D6`, `P3-2`):**
   - Each YAML file MUST define **at least 4 FAQ items** (`items.length >= 4`).
   - All item `id` values MUST match `/^[a-z0-9-]+$/` and be unique within the file.
   - **Renderable Base Guarantee (>= 3 items after filtering):** At least **3 items per page** MUST either omit `requires` or reference ONLY renderable dot-paths (`confirmed` or `pending` in `site/src/data/business.ts`, where `isRenderable(getFactByPath(business, path)) === true`).
   - **Conditional `unknown` Fact Gating (>= 1 gated item per page):** Each page SHOULD include at least 1 FAQ item that declares `requires: ['<dotPath>']` pointing to a valid `Fact<T>` in `site/src/data/business.ts` whose current status is `'unknown'` (e.g., `dayPass.price`, `firstVisit.price`, `features.ropeWallHeightM`, `gear.brands`, `aerial.price`, `mobileWall.priceFrom`, `store.brands`, `courses.ninos.openAccess`), verifying that `getFactByPath(business, dotPath)` returns a defined `Fact` object and that filtering drops `unknown`-bound items while keeping all `>= 3` renderable items!
   - **Valid Dot-Path Invariant:** Every string in any `requires: [...]` array across all 8 YAML files MUST resolve to a defined `Fact` object via `getFactByPath(business, dotPath) !== undefined` (zero typos or invalid paths).
   - **Zero Unconfirmed Numbers in Renderable Items (`R-D2`, `R-D4`, `R-C9`):** Any FAQ item that is renderable (omits `requires` or requires only `confirmed`/`pending` facts) MUST NOT contain unconfirmed numbers (`18 m`, `$5`, `$7`, `$8`, `$10`). If a renderable FAQ mentions a `pending` fact (`$90`, `$110`, `$25`, or opening hours), it MUST declare the corresponding `requires` path (e.g. `requires: ['courses.ninos.price']` or `requires: ['hours']`) AND state `"pendiente de confirmación"` in the answer text (`R-D7`).
4. **AEO Direct-Answer & Word Count Contract (`R-C9`, `P3-2`):**
   - Every FAQ answer `a` MUST start with a direct, declarative answer in its first sentence (not a question, not filler).
   - Every FAQ answer `a` MUST have a word count between **35 and 70 words** inclusive (`a.trim().split(/\s+/).length` between `35` and `70`, targeting `40–60` words per `SDD §4.2` and `IPC 022 P3-2`).

---

## 3. Interface & API Contracts

Package P3 does not export new TypeScript functions; it populates the Astro Content Collections consumed by `getCollection('pages')` and `getCollection('faq')` and validated against P1's contracts:
- `site/src/content.config.ts`: `ROUTE_ENUM`, `pageFrontmatterSchema`, `faqItemSchema`, `faqCollectionSchema`.
- `site/src/lib/facts.ts`: `getFactByPath(business, dotPath)`, `isRenderable(fact)`, `isSchemaEligible(fact)`.
- `site/src/data/business.ts`: `business` singleton.

In Vitest (`site/tests/p3-copy-faq.test.ts`), the content files are parsed directly from `site/src/content/pages/*.md` and `site/src/content/faq/*.yaml` and validated against `pageFrontmatterSchema`, `faqCollectionSchema`, `getFactByPath`, and `isRenderable`.

---

## 4. Security, Asset & Design System Invariants

### 4.1 Voice, Glossary & Banned Vocabulary (`R-C1`..`R-C11`, `AC-02`, `AC-10`, `AC-20`)
1. **Ecuadorian Spanish (`R-C1`, `AC-03`):**
   - 100% Ecuadorian Spanish (`es-EC`), addressing the reader as `tú` (and `ustedes` for plural groups).
   - Zero voseo or Peninsular `vosotros`.
   - Zero English content blocks (`R-C10`).
2. **Mandatory Climbing Glossary (`R-C2`, `AC-20`):**
   - Across the 16 content files, all mandatory terms MUST appear naturally:
     - `magnesio`
     - `cuerda`
     - `pies de gato (zapatos de escalada)` (mandatory exact first-mention phrase in `cursos.md`, `espacios.md`, and `outdoor-store.md`)
     - `muro`
     - `ruta` (or `rutas`)
     - `autoaseguro`
     - `boulder`
     - `pase diario`
     - `clase de prueba`
3. **Strict Banned Word & Phrase Perimeter (`R-C3`, `AC-02`):**
   - ZERO occurrences (case-insensitive) across all 16 files (`site/src/content/pages/*.md` and `site/src/content/faq/*.yaml`) of:
     - Substring/phrase bans (checked via `raw.toLowerCase().includes(banned.toLowerCase())` WITHOUT stripping diacritics so accented voseo imperatives like `escalá`/`reservá`/`mirá`/`probá`/`vení` do not false-positive collide with valid `tú`/noun forms like `escala`, `escalada`, `reserva`, `reservar`, `mira`, `venir`): `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `rocodromo`, `líder indiscutible`, `lider indiscutible`, `estándar mundial de oro`, `estandar mundial de oro`, `premium`, `experiencia única`, `experiencia unica`, `inolvidable`, `tenés`, `querés`, `podés`, `sumate`, `anotate`, `reservá`, `escalá`, `vení`, `mirá`, `probá`, `laburo`, `copado`, `chabón`, `chabon`, `boludo`, `quilombo`.
     - Standalone word bans (word-boundary `\b...\b`, case-insensitive): `\bpax\b`, `\bche\b`, `\bvos\b`, `\bsos\b`, `\bvosotros\b`.
4. **Safety Copy Contract (`R-C4`):**
   - Describe concrete measures: `equipo certificado Petzl` (arnés, pies de gato y casco), accompaniment by instructors, and safety protocols. Never promise absolute safety or zero risk.
5. **Official Slogan (`R-C5`):**
   - Only official slogan is `VIVE / RESPIRA / ESCALA / REPITE`.
6. **Exclamation & Capitalization Discipline (`R-C6`):**
   - Maximum **1 exclamation phrase (`!`) per section** (each frontmatter block and each `## ` markdown section or FAQ answer counts as a section: `(section.match(/!/g) || []).length <= 1`).
   - Zero ALL-CAPS body words of 5+ letters outside the official slogan `VIVE / RESPIRA / ESCALA / REPITE` and standard acronyms (`CIE`, `USD`, `FAQ`).
7. **Cliché Cap (`R-C7`, `R-C11`):**
   - `"desafiar la gravedad"` may appear **at most ONCE** across all 16 files combined (`0` or `1` occurrence total).
   - Ant-colony metaphor (`hormiga` / `hormigas` / `colonia`) applied with restraint (`R-C11`).
8. **Forbidden Legacy Phone Numbers (`OD-03`, `AC-10`):**
   - Zero occurrences of `98 319 4361`, `98 471 9495`, `983194361`, `984719495`. Official number is `+593 99 920 1024` (`+593999201024`).

---

## 5. Resilience, Fallback & Error Boundaries

1. **Missing / `unknown` Fact Resilience (`R-D2`, `R-D6`):**
   - When `dayPass.price`, `features.ropeWallHeightM`, `gear.*`, `aerial.price`, `mobileWall.*`, `promos.*.price`, or `store.brands` have `status: 'unknown'`, page prose omits those figures and discusses confirmed qualitative value propositions and WhatsApp inquiry flows without placeholders (`[validar]`, `$—`, `por confirmar`).
   - FAQ items that specifically answer questions about those `unknown` facts include `requires: ['<dotPath>']` so `resolveFaq` omits them cleanly at build time until the client confirms the data in `business.ts`.
2. **Minimum FAQ Render Floor:**
   - Every `faq/<slug>.yaml` file maintains at least 3 FAQ items whose `requires` is either omitted or references currently renderable facts (`confirmed` or `pending`), guaranteeing that no page ever renders an empty or sparse (< 3 items) FAQ accordion.

---

## 6. Architectural Decision Records (ADRs)

- **ADR-P3-01 (Deterministic Frontmatter + YAML Parser in Node Tests):**
  Because Vitest runs in a lightweight Node environment without invoking the full Astro build compiler for unit tests, `site/tests/p3-copy-faq.test.ts` parses frontmatter and YAML files deterministically and validates them directly with `pageFrontmatterSchema` and `faqCollectionSchema` from `site/src/content.config.ts`. To guarantee effortless, dependency-free parsing in both Astro's glob loader and Node unit tests, `site/src/content/pages/*.md` frontmatter and `site/src/content/faq/*.yaml` MUST use clean, standard YAML syntax.
- **ADR-P3-02 (Dual-Tier FAQ `requires[]` Design):**
  Each `site/src/content/faq/<slug>.yaml` contains 4 to 5 items: 3–4 unconditionally renderable items (omitting `requires` or binding to `confirmed`/`pending` paths like `nap.phoneE164`, `hours`, `courses.ninos.ageRange`, `courses.adultos.price`) plus 1–2 items bound to `unknown` paths (like `dayPass.price`, `features.ropeWallHeightM`, `gear.brands`, `aerial.price`, `mobileWall.priceFrom`, `store.brands`). This satisfies `R-D6` and `AC-15` both before and after client data confirmation.

---

## 7. Gate 1 Review Checklist

- [x] All 8 `site/src/content/pages/<slug>.md` routes, titles (10..60 chars), descriptions (120..160 chars), H1s, OG images, and citable `factBlock`s specified (`P3-1`, `R-S1`, `R-S7`, `R-C8`, `AC-14`).
- [x] All 8 `site/src/content/faq/<slug>.yaml` schemas, AEO 35–70 word direct answers, and `requires[]` bindings specified (`P3-2`, `R-C9`, `R-D6`, `AC-15`).
- [x] Mandatory glossary terms, first-mention `"pies de gato (zapatos de escalada)"`, and zero banned words/phones enforced (`P3-3`, `R-C1`..`R-C11`, `AC-02`, `AC-10`, `AC-20`).

---

## 8. Phase 02 Test-Writer Dispatch Briefing

### 8.1 Target Test File & Execution Scope
- **Target Test File:** `site/tests/p3-copy-faq.test.ts`
- **Forbidden Production Directories (Test-Writer MUST NOT create or modify):** `site/src/**` (`site/src/content/pages/**` and `site/src/content/faq/**` do not exist yet; the test suite MUST fail in the RED phase because those 16 files are missing).
- **Exact Imports to Use in `site/tests/p3-copy-faq.test.ts`:**
  - `import { readFileSync, existsSync } from 'node:fs';`
  - `import { resolve } from 'node:path';`
  - `import { describe, it, expect } from 'vitest';`
  - `import { ROUTE_ENUM, pageFrontmatterSchema, faqCollectionSchema } from '../src/content.config';`
  - `import { business } from '../src/data/business';`
  - `import { getFactByPath, isRenderable } from '../src/lib/facts';`
- **Note on Parsing `.md` and `.yaml` in `site/tests/p3-copy-faq.test.ts`:**
  Check if a YAML parser (`yaml` or `js-yaml`) is resolvable in `site/node_modules`; if not, implement a clean, self-contained helper in `site/tests/p3-copy-faq.test.ts` (or use dynamic import / deterministic YAML parser supporting top-level keys `route`, `headingId`, and `items` list with `id`, `q`, `a`, and optional `requires` array) so `p3-copy-faq.test.ts` requires ZERO new `package.json` dependencies.

### 8.2 Exhaustive Assertions Required in `site/tests/p3-copy-faq.test.ts`

1. **`SPEC-P3-01`: Existence & Schema Compliance of All 8 `pages/*.md` Files (`P3-1`, `R-S1`, `R-S7`, `AC-14`)**
   - Verify all 8 files exist at `site/src/content/pages/<slug>.md` for slugs `['index', 'cursos', 'espacios', 'planes', 'danza-aerea', 'muro-movil', 'outdoor-store', 'contacto']`.
   - Parse YAML frontmatter and markdown body of each file.
   - Assert `pageFrontmatterSchema.safeParse(frontmatter).success === true` for all 8 files.
   - Assert exact 1-to-1 route mapping (`index` -> `'/'`, `cursos` -> `'/cursos'`, `espacios` -> `'/espacios'`, `planes` -> `'/planes'`, `danza-aerea` -> `'/danza-aerea'`, `muro-movil` -> `'/muro-movil'`, `outdoor-store` -> `'/outdoor-store'`, `contacto` -> `'/contacto'`).
   - Assert `ogImage` equals `'/og/<slug>.jpg'` for each slug.
   - Assert all 8 `title` strings, all 8 `description` strings, and all 8 `h1` strings are unique across the 8 pages (`new Set(...).size === 8`).
   - Assert primary keyword presence (case-insensitive) in `title` and `h1` per `SDD §3.5` (e.g., `escalada` + `quito` on `index`; `clases de escalada` or `cursos de escalada` + `quito` on `cursos`; `muro` or `boulder` + `quito` on `espacios`; `planes` or `precio` + `escalada` on `planes`; `danza aérea` or `telas aéreas` on `danza-aerea`; `muro` + `móvil` on `muro-movil`; `pies de gato` or `tienda de montaña` on `outdoor-store`; `contacto` or `whatsapp` or `horarios` on `contacto`).
   - Assert Markdown body is non-empty (`>= 250` chars), contains at least two `## ` (`<h2>`) headings, and contains ZERO `# ` (`<h1>`) headings so single-H1 landmark integrity (`A-02`, `AC-14`) is preserved.

2. **`SPEC-P3-02`: Citable `factBlock` Contract (`R-C8`, `R-D2`, `R-D4`)**
   - For each of the 8 `pages/*.md` files, assert `frontmatter.factBlock`:
     - Contains 2 to 3 sentences (split on `/[.!?]+(?:\s+|$)/` filtering non-empty segments yields `2` or `3`).
     - Mentions `"La Colonia Centro Integral de Escalada"` or `"La Colonia CIE"`.
     - Mentions `"Quito"` and `"frente a Plaza de las Américas"` (case-insensitive).
     - Does NOT contain unconfirmed numbers (`18 m`, `18 metros`, `$5`, `$7`, `$8`, `$10`).

3. **`SPEC-P3-03`: Existence, Schema & AEO Compliance of All 8 `faq/*.yaml` Files (`P3-2`, `R-C9`, `R-D6`, `AC-15`)**
   - Verify all 8 files exist at `site/src/content/faq/<slug>.yaml`.
   - Parse each YAML file and assert `faqCollectionSchema.safeParse(data).success === true`.
   - Assert exact 1-to-1 route mapping and `headingId === 'faq-title'`.
   - Assert each file has `items.length >= 4` and all `item.id` values within a file are unique.
   - **AEO Answer Contract (`R-C9`):** For every item across all 8 files:
     - Word count `item.a.trim().split(/\s+/).length` is `>= 35` and `<= 70`.
     - First sentence is a direct declarative statement (does not start with `¿` or end with `?`).
   - **`requires[]` Binding & Resolution Contract (`R-D6`):**
     - For every item with `requires`, assert every `dotPath` in `item.requires` resolves to a defined `Fact` object via `getFactByPath(business, dotPath) !== undefined`.
     - Filter items using `item.requires ? item.requires.every((p) => isRenderable(getFactByPath(business, p))) : true` and assert that **every page retains at least 3 renderable FAQ items** (`renderableItems.length >= 3`).
     - Assert that **every page has at least 1 FAQ item gated by a currently `unknown` fact** (`items.some((item) => item.requires?.some((p) => getFactByPath(business, p)?.status === 'unknown'))`) so `R-D6` dynamic filtering is actively exercised across all 8 pages.
     - Assert that no renderable FAQ item contains unconfirmed numbers (`18 m`, `18 metros`, `$5`, `$7`, `$8`, `$10`).

4. **`SPEC-P3-04`: Mandatory Climbing Glossary & First-Mention Rules (`R-C2`, `OD-06`, `AC-20`)**
   - Across the combined text of `pages/*.md` and `faq/*.yaml`, assert presence (case-insensitive) of all mandatory glossary terms:
     - `magnesio`, `cuerda`, `pies de gato (zapatos de escalada)`, `muro`, `ruta`, `autoaseguro`, `boulder`, `pase diario`, `clase de prueba`.
   - In `cursos.md`, `espacios.md`, and `outdoor-store.md`, assert that `"pies de gato (zapatos de escalada)"` appears, and its first occurrence index is equal to the first occurrence index of `"pies de gato"` (i.e. the very first mention of `pies de gato` in each of those 3 files uses the full gloss `"pies de gato (zapatos de escalada)"`).

5. **`SPEC-P3-05`: Adversarial Banned Words, Tone, Slogan & Legacy Phone Perimeter (`R-C1`, `R-C3`..`R-C7`, `AC-02`, `AC-10`)**
   - Across every one of the 16 files (`pages/*.md` and `faq/*.yaml`), assert ZERO matches (case-insensitive via `raw.toLowerCase().includes(banned.toLowerCase())` preserving diacritics so `escalá`/`reservá`/`mirá` do not collide with `escalada`/`escala`/`reservar`) for all banned substrings:
     `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `rocodromo`, `líder indiscutible`, `lider indiscutible`, `estándar mundial de oro`, `estandar mundial de oro`, `premium`, `experiencia única`, `experiencia unica`, `inolvidable`, `tenés`, `querés`, `podés`, `sumate`, `anotate`, `reservá`, `escalá`, `vení`, `mirá`, `probá`, `laburo`, `copado`, `chabón`, `chabon`, `boludo`, `quilombo`.
   - Assert ZERO matches for standalone word-boundary regexes `/\bpax\b/i`, `/\bche\b/i`, `/\bvos\b/i`, `/\bsos\b/i`, `/\bvosotros\b/i`.
   - Assert ZERO matches for forbidden legacy phone numbers: `98 319 4361`, `98 471 9495`, `983194361`, `984719495` (`AC-10`).
   - Assert `"desafiar la gravedad"` appears at most ONCE across all 16 files combined (`<= 1`, `R-C7`).
   - Assert max 1 exclamation mark (`!`) per section in `pages/*.md` (splitting on `^##\s+`m) and max 1 `!` per FAQ answer `a` (`R-C6`).
   - Assert `pending` fact disclosure (`R-D7`): whenever any `.md` body or renderable FAQ answer mentions `$90`, `$110`, `$25`, or `08:00`, that file/answer includes `"pendiente de confirmación"`.
   - Assert safety copy compliance (`R-C4`): `cursos.md`, `espacios.md`, and `muro-movil.md` mention concrete safety measures (`Petzl` or `instructores` or `protocolos`).

---

## 9. As-Built Implementation & Verification Record (Wave 3B Complete)

| Field | Value |
|---|---|
| **Wave 3B Status** | ✅ **COMPLETED, AUDITED & QA-APPROVED** (2026-10-30) |
| **Code Audit Sign-Off** | `docs/audits/code-audit-content-faq.md` (APPROVED — 0 defects, 0 boundary violations) |
| **E2E QA Sign-Off** | `docs/qa-content-faq-briefing.md` (QA_APPROVED — Multi-viewport, dialect & AEO verified) |
| **Test Telemetry** | 29/29 tests GREEN in `site/tests/p3-copy-faq.test.ts` · 96/96 full workspace regression |
| **Typecheck & Build** | `astro check` (0 errors) · `astro build` (static generation complete) |

### 9.1 As-Built Inventory (16 Production Content Files)

All 16 production content artifacts are authored strictly within allowed Wave 3B boundaries and pass static schema validation without warnings:

1. **Pages Collection (`site/src/content/pages/*.md`)**:
   - `index.md`: Route `/`, title `Escalada en Quito | La Colonia Gimnasio de Escalada`, unique H1, citable `factBlock` (2 sentences, confirmed facts only), 2 `##` sections.
   - `cursos.md`: Route `/cursos`, title `Cursos de Escalada en Quito | Niños y Adultos La Colonia`, unique H1, mandatory gloss `"pies de gato (zapatos de escalada)"` on first mention, safety gear references (`Petzl`).
   - `espacios.md`: Route `/espacios`, title `Muro de Escalada y Boulder en Quito | Espacios La Colonia`, unique H1, zones confirmed (`muro de cuerda`, `autoaseguro`, `boulder`, `zona de entrenamiento`), zero mention of unconfirmed 18m height or slackline.
   - `planes.md`: Route `/planes`, title `Planes y Precios de Escalada en Quito | La Colonia CIE`, unique H1, WhatsApp booking flow described without unconfirmed day-pass prices.
   - `danza-aerea.md`: Route `/danza-aerea`, title `Danza Aérea en Quito | Clases de Telas y Lira La Colonia`, unique H1, confirmed disciplines (`telas`, `lira`), trial class flow via WhatsApp.
   - `muro-movil.md`: Route `/muro-movil`, title `Muro de Escalada Móvil en Quito | Eventos y Team Building`, unique H1, corporate and school event rental specs, safety protocols.
   - `outdoor-store.md`: Route `/outdoor-store`, title `Tienda de Montaña en Quito | Pies de Gato y Equipo La Colonia`, unique H1, mandatory gloss `"pies de gato (zapatos de escalada)"` on first mention, store categories.
   - `contacto.md`: Route `/contacto`, title `Contacto y Horarios en Quito | WhatsApp La Colonia CIE`, unique H1, official address (`Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas`) and official WhatsApp `+593 99 920 1024`.

2. **FAQ Collection (`site/src/content/faq/*.yaml`)**:
   - 8 YAML documents (`index.yaml`, `cursos.yaml`, `espacios.yaml`, `planes.yaml`, `danza-aerea.yaml`, `muro-movil.yaml`, `outdoor-store.yaml`, `contacto.yaml`), 32 total FAQ items.
   - Every single answer opens with a direct, conclusive answer in the first sentence.
   - Answer lengths strictly bounded between 35 and 70 words (AEO-optimized).
   - Dynamic fact gating: Every file contains `>= 3` renderable items and `>= 1` item gated by an `unknown` fact in `site/src/data/business.ts` via `requires[]`. All dotPaths are validated and resolve to defined `Fact` objects.

### 9.2 Zero-Drift & Dialect Compliance Verification
- **Dialect Integrity**: 100% `es-EC` formal/cercano, natural tuteo, 0 Argentine voseo forms (`tenés`, `querés`, `sumate`, `escalá`).
- **Glossary & Banned Words**: Mandatory climbing terms verified (`magnesio`, `cuerda`, `autoaseguro`, `boulder`). Banned terms (`magnesia`, `soga`, `auto-belay`, `rocódromo`, `100% seguro`, `cero riesgos`, `brutal`, `premium`) have zero occurrences.
- **Legacy Phone Elimination**: 0 occurrences of deprecated phone numbers (`98 319 4361`, `98 471 9495`). Official WhatsApp `+593 99 920 1024` used universally.
