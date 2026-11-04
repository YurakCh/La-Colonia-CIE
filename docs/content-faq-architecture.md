# Sprint v2 Architecture Blueprint: Package V2-P3 — Copy & FAQ Migration

| Field | Value |
|---|---|
| **Document ID** | `docs/content-faq-architecture.md` |
| **Pod / Wave** | `Pod Content & FAQ` (`chat-mvviwq49`) — Sprint v2 Wave 2 (`Package V2-P3: Copy & FAQ Migration`) |
| **Gate 1 Status** | APPROVED by Sovereign Authority Yurak Chalen via `docs/sdd/ui-refinement-sdd.md` v2.0 (`IPC 036`) & GM Task Dispatch (`IPC 042`) |
| **Normative Precedence** | (1) `docs/sdd/sdd.md` §1.3 `OD-01`..`OD-09` & `docs/sdd/ui-refinement-sdd.md` `OD-10`..`OD-16` → (2) `docs/copy-guide.md` → (3) `.agents/rules/brand-rules.md` → (4) `docs/seo-plan.md` → (5) `decisions.md` |

---

## 1. Executive Summary & Domain Scope

### 1.1 Architectural Topology & Runtime Strategy
Package V2-P3 (`Copy & FAQ Migration`) executes the static content layer evolution for Sprint v2 of *La Colonia — Centro Integral de Escalada* (`es-EC`, Quito, Ecuador) per `docs/sdd/ui-refinement-sdd.md` (§3, §5, §7 AC-V2-11/14, §8) and GM Dispatch `042_gm_to_arch_content-faq_v2_wave2_p3.xml`.

The core mission of V2-P3 is the architectural repositioning of the climbing gear store:
1. **Physical Store Repositioning (`OD-10`, `M-V2-P3-01`, `M-V2-P3-04`):** Complete migration from legacy `/outdoor-store` to the canonical physical store route `/tienda-escalada-quito`. Renaming `site/src/content/pages/outdoor-store.md` → `tienda-escalada-quito.md` and `site/src/content/faq/outdoor-store.yaml` → `tienda-escalada-quito.yaml`.
2. **Zero E-commerce Guarantee (`M-V2-P3-02`, `AC-V2-11`):** La Colonia operates an in-gym pro-shop, NOT an online store. Markdown and FAQ content MUST NOT contain prices, dollar signs, "comprar online", "tienda online", "envío", "carrito", or any transactional e-commerce vocabulary. The mandatory conversion call-to-action is: `"Consulta stock y talla en recepción o por WhatsApp"`.
3. **Eradication of "Outdoor Store" (`M-V2-P3-03`, `AC-V2-13`):** The literal branding "Outdoor Store" is 100% eradicated across all 8 markdown pages and all 8 FAQ collections.
4. **Contextual Cross-Domain FAQ (`M-V2-P3-05`, `AC-V2-14`):** Injection of new FAQ item `donde-compro-pies-de-gato-quito` into `site/src/content/faq/espacios.yaml` directing prospective climbers to the physical gym pro-shop at Av. República N35-231.

All files are strictly evaluated at build time (`output: 'static'`) within Astro Content Collections defined in `site/src/content.config.ts`.

### 1.2 Exclusive File & Route Ownership Boundaries (`DOMAIN BOUNDARY ENFORCEMENT`)

- **Allowed Paths (Exclusive Pod Lock for V2-P3):**
  - `docs/content-faq-architecture.md` (Domain Architect)
  - `site/tests/p3-copy-faq.test.ts` (Test-Writer)
  - `site/src/content/pages/index.md` (Executor)
  - `site/src/content/pages/cursos.md` (Executor)
  - `site/src/content/pages/espacios.md` (Executor)
  - `site/src/content/pages/planes.md` (Executor)
  - `site/src/content/pages/danza-aerea.md` (Executor)
  - `site/src/content/pages/muro-movil.md` (Executor)
  - `site/src/content/pages/tienda-escalada-quito.md` (Executor — renamed from `outdoor-store.md`)
  - `site/src/content/pages/contacto.md` (Executor)
  - `site/src/content/faq/index.yaml` (Executor)
  - `site/src/content/faq/cursos.yaml` (Executor)
  - `site/src/content/faq/espacios.yaml` (Executor)
  - `site/src/content/faq/planes.yaml` (Executor)
  - `site/src/content/faq/danza-aerea.yaml` (Executor)
  - `site/src/content/faq/muro-movil.yaml` (Executor)
  - `site/src/content/faq/tienda-escalada-quito.yaml` (Executor — renamed from `outdoor-store.yaml`)
  - `site/src/content/faq/contacto.yaml` (Executor)

- **Forbidden Paths (Strictly Out-of-Scope / Locked by Core Web or Inmutable):**
  - `site/src/data/**` (Settled in V2-P1; read-only)
  - `site/src/content.config.ts` (Settled in V2-P1; read-only)
  - `site/src/components/**` (Locked by Pod Core Web V2-P2)
  - `site/src/pages/**` (Reserved for Wave 3 Page Assembly V2-P5)
  - `site/src/lib/**` (Locked by Pod Core Web V2-P4)
  - `docs/sdd/sdd.md` (v1 baseline; 100% immutable)
  - `Brand-docs-do-not-upload-anywhere/**`, `wireframes/**` (read-only references)

- **Parallel Pod Test Execution Rule:**
  - Target suite only: `cd site && npx vitest run tests/p3-copy-faq.test.ts`
  - Workspace regression: `cd site && npx vitest run --exclude tests/p2-p4-components-seo.test.ts`

---

## 2. Data Models, Schemas & Storage Contracts

Static storage under `site/src/content/` conforms to the validated schemas in `site/src/content.config.ts`:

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
  '/tienda-escalada-quito',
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
Every `.md` file in `site/src/content/pages/` MUST conform to these exact slugs, routes, `ogImage` paths, and keyword targets:

| File (`site/src/content/pages/`) | `route` | `ogImage` | Primary Keyword Requirement in `title` & `h1` | `factBlock` Contract (`R-C8`) |
|---|---|---|---|---|
| `index.md` | `'/'` | `'/og/index.jpg'` | `escalada` + `Quito` | 2–3 sentences, includes `"La Colonia Centro Integral de Escalada"` or `"La Colonia CIE"`, `"Quito"`, `"frente a Plaza de las Américas"`, and confirmed facts (`muro de cuerda`, `boulder`, `autoaseguro`). Zero `unknown` metrics. |
| `cursos.md` | `'/cursos'` | `'/og/cursos.jpg'` | `clases de escalada` or `cursos de escalada` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, kids age `5 a 15 años`, adults `16+`, `8 a 12 clases` per month, `equipo certificado Petzl`, `salida a roca natural`. |
| `espacios.md` | `'/espacios'` | `'/og/espacios.jpg'` | `muro de escalada` / `boulder` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed zones (`muro de cuerda`, `autoaseguro`, `zona de boulder`, `zona de entrenamiento`). Zero unconfirmed metrics. |
| `planes.md` | `'/planes'` | `'/og/planes.jpg'` | `planes` / `precios` + `escalada` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, `pase diario` (referencing `muro de cuerda`, `autoaseguro`, and `boulder`), monthly courses, and WhatsApp transfer booking flow. |
| `danza-aerea.md` | `'/danza-aerea'` | `'/og/danza-aerea.jpg'` | `danza aérea` / `telas aéreas` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed disciplines (`telas` y `lira`), and `clase de prueba` availability via WhatsApp. |
| `muro-movil.md` | `'/muro-movil'` | `'/og/muro-movil.jpg'` | `muro de escalada móvil` / `team building` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, mobile climbing wall rental for corporate `team building`, schools, and events with quotation via WhatsApp. |
| `tienda-escalada-quito.md` | `'/tienda-escalada-quito'` | `'/og/tienda-escalada-quito.jpg'` | `tienda de escalada` + `pies de gato` + `arneses` + `magnesio` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"frente a Plaza de las Américas"`, physical pro-shop inside the climbing gym, confirmed store categories (`pies de gato (zapatos de escalada)`, `magnesio`, `arneses`, `cuerdas y mosquetones`). Zero e-commerce wording, zero prices, zero dollar signs. |
| `contacto.md` | `'/contacto'` | `'/og/contacto.jpg'` | `contacto` / `horarios` / `WhatsApp` + `La Colonia` + `Quito` | 2–3 sentences with entity name, `"Quito"`, `"Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas"`, and official WhatsApp `+593 99 920 1024`. |

#### Strict Specification for `tienda-escalada-quito.md` (`M-V2-P3-01`, `M-V2-P3-02`, `M-V2-P3-03`, `AC-V2-11`):
1. **Frontmatter Constraints:**
   - `route`: `"/tienda-escalada-quito"`
   - `title`: `"Tienda de escalada en Quito: pies de gato y magnesio"` (52 chars, strictly conforming to `10 <= length <= 60` and SERP budget).
   - `h1`: `"Tienda de escalada en Quito: pies de gato, arneses y magnesio"` (61 chars, conforming to `h1.length >= 5` and SDD v2 §2.2/§5/§7 AC-V2-11).
   - `description`: 120–160 characters in `es-EC` (e.g., `"Visita nuestra tienda física de escalada en Quito dentro de La Colonia. Asesoría técnica en pies de gato, arneses y magnesio para sala y roca natural."` — 151 chars).
   - `ogImage`: `"/og/tienda-escalada-quito.jpg"`
   - `factBlock`: 2–3 sentences containing `"La Colonia Centro Integral de Escalada"` or `"La Colonia CIE"`, `"Quito"`, `"frente a Plaza de las Américas"`, confirmed categories, and reception consultation flow.
2. **Body Copy & Section Invariants:**
   - At least 2 `## ` (`<h2>`) sections (e.g. `## Asesoría técnica y equipamiento especializado` and `## Magnesio, accesorios y seguridad para tu escalada`).
   - ZERO `# ` (`<h1>`) in the Markdown body.
   - First mention of climbing shoes MUST use the exact glossary gloss: `"pies de gato (zapatos de escalada)"` (`OD-06`, `R-C2`).
   - Concrete 4 categories highlighted: `pies de gato`, `magnesio`, `arneses`, `cuerdas y mosquetones`.
   - Mandatory CTA text prominently rendered: `"Consulta stock y talla en recepción o por WhatsApp"`.
3. **Adversarial Zero E-Commerce Regex Boundary (`M-V2-P3-02`, `AC-V2-11`):**
   - The body and frontmatter MUST pass:
     `/(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i.test(content) === false`
   - ZERO occurrences of `comprar online`, `tienda online`, `envío`, `envíos`, `carrito`, `agregar al carrito`, `$`, prices, or payment terms.
4. **Eradication of Legacy Branding (`M-V2-P3-03`, `AC-V2-13`):**
   - ZERO occurrences of `"Outdoor Store"` across all markdown and FAQ files.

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

#### Specifications for Renamed & Modified FAQ Collections

1. **`tienda-escalada-quito.yaml` (`M-V2-P3-04` — renamed from `outdoor-store.yaml`):**
   - `route`: `"/tienda-escalada-quito"`
   - `headingId`: `"faq-title"`
   - At least 4 FAQ items (`items.length >= 4`).
   - Every answer `a` between **35 and 70 words** inclusive (`a.trim().split(/\s+/).length` between `35` and `70`).
   - Direct declarative answer first in sentence 1.
   - Gated fact: At least 1 item bound to `requires: ['store.brands']` (which is `unknown`), dropped during render but present for schema contract.
   - Renderable floor: At least 3 items either without `requires` or requiring confirmed facts (like `store.categories`).
   - ZERO occurrences of "Outdoor Store" or e-commerce terms.

2. **`espacios.yaml` — Injected Contextual FAQ (`M-V2-P3-05`, `AC-V2-14`):**
   - In addition to existing items (`como-funciona-autoaseguro`, `area-entrenamiento-funcional`, `seguridad-zona-boulder`, `zona-slackline-equilibrio`), `espacios.yaml` MUST include:
     - `id`: `"donde-compro-pies-de-gato-quito"`
     - `q`: `"¿Dónde compro pies de gato en Quito?"`
     - `a`: Direct, conclusive declarative answer pointing to the physical climbing store inside the gym at Av. República N35-231 frente a Plaza de las Américas, mentioning fitting/stock consultation in reception and sizing assistance. Word count MUST be between **35 and 70 words**.
     - `requires`: Omitted (unconditionally renderable) or requiring `store.categories`.

---

## 3. Interface & API Contracts

Package V2-P3 populates and maintains the Astro Content Collections consumed statically by `getCollection('pages')` and `getCollection('faq')`:
- Collections: `pages` (`src/content/pages/*.md`), `faq` (`src/content/faq/*.yaml`).
- Slugs (8 exact): `['index', 'cursos', 'espacios', 'planes', 'danza-aerea', 'muro-movil', 'tienda-escalada-quito', 'contacto']`.
- Routes (8 exact): `['/', '/cursos', '/espacios', '/planes', '/danza-aerea', '/muro-movil', '/tienda-escalada-quito', '/contacto']`.

---

## 4. Security, Asset & Design System Invariants

### 4.1 Voice, Glossary & Banned Vocabulary (`R-C1`..`R-C11`, `AC-02`, `AC-10`, `AC-20`, `OD-06`, `OD-07`, `OD-10`)
1. **Ecuadorian Spanish (`R-C1`, `AC-03`):**
   - 100% Ecuadorian Spanish (`es-EC`), addressing the reader as `tú` (and `ustedes` for plural groups).
   - Zero voseo (`tenés`, `querés`, `podés`, `sumate`, `anotate`, `reservá`, `escalá`, `vení`, `mirá`, `probá`).
   - Zero Peninsular `vosotros`.
2. **Mandatory Climbing Glossary (`R-C2`, `OD-06`, `AC-20`, `OD-09`):**
   - Mandatory term: `magnesio` (NEVER `magnesia`, per `OD-06` and `ODR-009`).
   - Mandatory exact first-mention phrase in `cursos.md`, `espacios.md`, and `tienda-escalada-quito.md`: `"pies de gato (zapatos de escalada)"`.
   - Core terms present across collections: `magnesio`, `cuerda`, `muro`, `ruta`, `autoaseguro`, `boulder`, `pase diario`, `clase de prueba`.
3. **Strict Banned Word & Phrase Perimeter (`R-C3`, `AC-02`, `OD-07`):**
   - Substring bans: `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `rocodromo`, `líder indiscutible`, `lider indiscutible`, `estándar mundial de oro`, `estandar mundial de oro`, `premium`, `experiencia única`, `experiencia unica`, `inolvidable`, `tenés`, `querés`, `podés`, `sumate`, `anotate`, `reservá`, `escalá`, `vení`, `mirá`, `probá`, `laburo`, `copado`, `chabón`, `chabon`, `boludo`, `quilombo`.
   - Standalone word bans: `\bpax\b`, `\bche\b`, `\bvos\b`, `\bsos\b`, `\bvosotros\b`.
4. **Physical Store Banned Vocabulary (`M-V2-P3-02`, `M-V2-P3-03`, `AC-V2-11`, `AC-V2-13`):**
   - Literal ban across all 16 content files: `"Outdoor Store"` (case-insensitive).
   - E-commerce ban on `tienda-escalada-quito.md`: `/(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i`.
5. **Safety Copy & Official Slogan (`R-C4`, `R-C5`):**
   - Safety described with concrete equipment (`Petzl`, instructors, protocols).
   - Only official slogan: `VIVE / RESPIRA / ESCALA / REPITE`.
6. **Official Contact Information (`OD-03`, `OD-04`, `AC-10`):**
   - Phone/WhatsApp: `+593 99 920 1024` (`+593999201024`). Deprecated numbers `98 319 4361` and `98 471 9495` strictly forbidden.
   - Address: `Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas, Quito`.

---

## 5. Resilience, Fallback & Error Boundaries

1. **Missing / `unknown` Fact Resilience (`R-D2`, `R-D6`):**
   - `store.brands` has status `'unknown'`. FAQ item `marcas-distribuidas-tienda` in `tienda-escalada-quito.yaml` includes `requires: ['store.brands']` so `resolveFaq()` cleanly drops it until authorized. Zero unconfirmed brand names are rendered.
2. **Minimum FAQ Render Floor:**
   - Every YAML file maintains `>= 3` renderable FAQ items, guaranteeing no empty or sparse accordions.

---

## 6. Architectural Decision Records (ADRs)

- **ADR-V2-P3-01 (Repositioning from E-Commerce "Outdoor Store" to Physical Pro-Shop Landing Page):**
  *Context:* The v1 name `/outdoor-store` generated cognitive dissonance and implied an online shopping experience with cart and checkout, which La Colonia does not provide.
  *Decision:* Rename route and content files to `/tienda-escalada-quito` (`tienda-escalada-quito.md` and `tienda-escalada-quito.yaml`). Enforce zero e-commerce vocabulary (`AC-V2-11`) and channel all sizing and stock inquiries to reception or official WhatsApp.
- **ADR-V2-P3-02 (Cross-Domain FAQ Injection in `espacios.yaml`):**
  *Context:* Prospective climbers viewing facilities (`/espacios`) frequently ask where to acquire climbing gear in Quito.
  *Decision:* Inject item `donde-compro-pies-de-gato-quito` into `site/src/content/faq/espacios.yaml`, pointing directly to the gym's pro-shop at Av. República N35-231 to satisfy AEO search intent and drive foot traffic without creating circular dependencies.
- **ADR-V2-P3-03 (Title Length Boundary Reconciliation vs H1):**
  *Context:* `docs/sdd/ui-refinement-sdd.md` §2.2 specifies H1 as `"Tienda de escalada en Quito: pies de gato, arneses y magnesio"` (61 characters). However, `pageFrontmatterSchema` in `site/src/content.config.ts` enforces `title: z.string().min(10).max(60)` per SEO limits (`SDD §3.5`), creating an off-by-one contradiction if `title` is set identically to `h1`.
  *Decision:* Retain full H1 as `"Tienda de escalada en Quito: pies de gato, arneses y magnesio"` (61 chars, satisfying `h1.length >= 5` and `AC-V2-11`), while setting frontmatter `title` to `"Tienda de escalada en Quito: pies de gato y magnesio"` (52 chars). This preserves the 60-character SERP budget, includes core search keywords (`tienda de escalada`, `quito`, `pies de gato`, `magnesio`), requires zero changes to immutable schema configurations, and unblocks the inner loop.

---

## 7. Gate 1 Review Checklist (Sprint v2 Wave 2 V2-P3)

- [x] Slugs updated: `tienda-escalada-quito` replaces `outdoor-store` across all schemas and route matrices (`M-V2-P3-01`, `M-V2-P3-04`).
- [x] Title specified: `"Tienda de escalada en Quito: pies de gato y magnesio"` (52 chars, <= 60 chars) and H1: `"Tienda de escalada en Quito: pies de gato, arneses y magnesio"` (61 chars) (`M-V2-P3-01`, ADR-V2-P3-03).
- [x] Zero e-commerce words and regex `/(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i` enforced (`M-V2-P3-02`, `AC-V2-11`).
- [x] Mandatory CTA specified: `"Consulta stock y talla en recepción o por WhatsApp"` (`M-V2-P3-02`).
- [x] Literal `"Outdoor Store"` 100% eradicated from all markdown and YAML files (`M-V2-P3-03`, `AC-V2-13`).
- [x] Injected FAQ item `donde-compro-pies-de-gato-quito` in `espacios.yaml` fully specified (35–70 words, direct answer) (`M-V2-P3-05`, `AC-V2-14`).
- [x] Test-Writer dispatch assertions detailed for Phase RED (`M-V2-P3-06`).

---

## 8. Phase 02 Test-Writer Dispatch Briefing

### 8.1 Target Test File & Execution Scope
- **Target Test File:** `site/tests/p3-copy-faq.test.ts`
- **Exclusive Test-Writer Lock:** `site/tests/p3-copy-faq.test.ts`. Test-Writer MUST NOT modify files under `site/src/**` or `docs/**`.
- **Command:** `cd site && npx vitest run tests/p3-copy-faq.test.ts`

### 8.2 Mandatory Updates in `site/tests/p3-copy-faq.test.ts`
The Test-Writer MUST update `site/tests/p3-copy-faq.test.ts` to implement the following adversarial contracts:

1. **Update `ALL_SLUGS` and `SLUG_TO_ROUTE` Constants:**
   ```ts
   export const ALL_SLUGS = [
     'index',
     'cursos',
     'espacios',
     'planes',
     'danza-aerea',
     'muro-movil',
     'tienda-escalada-quito',
     'contacto',
   ] as const;

   export const SLUG_TO_ROUTE: Record<PageSlug, (typeof ROUTE_ENUM)[number]> = {
     index: '/',
     cursos: '/cursos',
     espacios: '/espacios',
     planes: '/planes',
     'danza-aerea': '/danza-aerea',
     'muro-movil': '/muro-movil',
     'tienda-escalada-quito': '/tienda-escalada-quito',
     contacto: '/contacto',
   };
   ```
2. **Update Keyword Check for `tienda-escalada-quito`:**
   In `checkPrimaryKeyword(slug, text)`:
   - For `'tienda-escalada-quito'`: assert normalized text includes `tienda` and `escalada` and `quito` (or `pies de gato` / `arneses` / `magnesio`).
3. **Mandate M-V2-P3-01 Assertions (`tienda-escalada-quito.md`):**
   - File exists at `site/src/content/pages/tienda-escalada-quito.md`.
   - Legacy file `site/src/content/pages/outdoor-store.md` MUST NOT exist.
   - `route` equals `'/tienda-escalada-quito'`.
   - `title` equals `'Tienda de escalada en Quito: pies de gato y magnesio'`.
   - `h1` equals `'Tienda de escalada en Quito: pies de gato, arneses y magnesio'`.
   - `description` length is `>= 120` and `<= 160` characters in `es-EC`.
4. **Mandate M-V2-P3-02 Assertions (Zero E-Commerce Words & Mandatory CTA):**
   - For `tienda-escalada-quito.md`:
     - Assert `/(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i.test(rawMarkdown) === false`.
     - Assert raw text contains exact string `"Consulta stock y talla en recepción o por WhatsApp"`.
5. **Mandate M-V2-P3-03 Assertions (Eradication of "Outdoor Store"):**
   - Iterate over all 8 page files and all 8 FAQ files:
     - Assert `/outdoor\s*store/i.test(raw) === false`.
6. **Mandate M-V2-P3-04 Assertions (`tienda-escalada-quito.yaml`):**
   - File exists at `site/src/content/faq/tienda-escalada-quito.yaml`.
   - Legacy file `site/src/content/faq/outdoor-store.yaml` MUST NOT exist.
   - Validates against `faqCollectionSchema`.
   - `route` equals `'/tienda-escalada-quito'`.
7. **Mandate M-V2-P3-05 Assertions (`espacios.yaml` Injected FAQ):**
   - Load `site/src/content/faq/espacios.yaml`.
   - Assert `items` contains an item with `id === 'donde-compro-pies-de-gato-quito'`.
   - Assert item `q` equals `'¿Dónde compro pies de gato en Quito?'`.
   - Assert item `a` mentions the physical climbing gym pro-shop and `Av. República N35-231` (or `Plaza de las Américas`).
   - Assert word count of `a` is between 35 and 70 words.
8. **Phase RED Verification:**
   - Once `site/tests/p3-copy-faq.test.ts` is updated, running `vitest run tests/p3-copy-faq.test.ts` MUST fail (RED) because `tienda-escalada-quito.md` and `tienda-escalada-quito.yaml` do not exist yet, and `outdoor-store.*` still exist. This confirms adversarial test validity before dispatching Gate 2 and Phase GREEN Executor.

---

## 9. As-Built Implementation & Verification Record (Sprint v2 Wave 2 V2-P3)

| Field | Value |
|---|---|
| **Package Status** | ✅ **QA_APPROVED** (2026-10-30) · Ready for Gate 3 |
| **Code Audit Sign-Off** | `docs/audits/code-audit-content-faq.md` (APPROVED — 0 defects, 0 test tampering, 0 boundary violations) |
| **E2E QA Sign-Off** | `docs/qa-content-faq-briefing.md` (QA_APPROVED — Multi-viewport, interactive FAQ & dialect verified) |
| **Test Telemetry** | **34/34 GREEN** in `site/tests/p3-copy-faq.test.ts` · **82/82 GREEN** baseline regression · **132/132 GREEN** full workspace |
| **Content Collections** | Astro content sync 100% clean, 0 TypeScript errors |

### 9.1 As-Built Inventory (16 Content Files)
1. **Pages (`site/src/content/pages/*.md`)**:
   - `index.md`: Route `/`, title `Escalada en Quito | La Colonia Gimnasio de Escalada`.
   - `cursos.md`: Route `/cursos`, title `Cursos y Clases de Escalada en Quito | La Colonia`.
   - `espacios.md`: Route `/espacios`, title `Muro de Escalada y Boulder en Quito | Espacios CIE`.
   - `planes.md`: Route `/planes`, title `Planes y Precios de Escalada en Quito | La Colonia`.
   - `danza-aerea.md`: Route `/danza-aerea`, title `Danza Aérea y Telas en Quito | La Colonia CIE`.
   - `muro-movil.md`: Route `/muro-movil`, title `Muro de Escalada Móvil en Quito | Team Building`.
   - `tienda-escalada-quito.md` (replaces legacy `outdoor-store.md`): Route `/tienda-escalada-quito`, title `Tienda de escalada en Quito: pies de gato y magnesio` (52 chars), H1 `Tienda de escalada en Quito: pies de gato, arneses y magnesio` (61 chars), mandatory CTA `"Consulta stock y talla en recepción o por WhatsApp"`, 0 e-commerce terms.
   - `contacto.md`: Route `/contacto`, title `Contacto y Horarios en Quito | La Colonia CIE`.

2. **FAQ (`site/src/content/faq/*.yaml`)**:
   - `index.yaml`, `cursos.yaml`, `espacios.yaml`, `planes.yaml`, `danza-aerea.yaml`, `muro-movil.yaml`, `tienda-escalada-quito.yaml`, `contacto.yaml`.
   - `espacios.yaml`: Injected FAQ item `donde-compro-pies-de-gato-quito` (50 words) directing to the physical pro-shop at Av. República N35-231 frente a Plaza de las Américas.
   - `tienda-escalada-quito.yaml` (replaces legacy `outdoor-store.yaml`): Route `/tienda-escalada-quito`, 4 FAQ items, dynamic fact gating on `store.brands`.
   - "Outdoor Store" 100% eradicated across all 16 files.

