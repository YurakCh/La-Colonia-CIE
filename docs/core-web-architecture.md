# Core Web Architecture Specification — Sprint v2 Wave 2 (Packages V2-P2: UI Components & V2-P4: SEO / Schema / GEO)

## 1. Executive Summary & Domain Scope

### 1.1 Architectural Topology & Runtime Strategy
- **Target System**: Static multi-page website for *La Colonia — Centro Integral de Escalada* (Quito, Ecuador), built with Astro (`output: 'static'`) inside the isolated production subfolder `site/` (`C:\Users\yurak\Documents\Proyectos\La-Colonia\site`) and targeting Cloudflare Pages (`site/dist/`).
- **Locale & Voice**: Ecuadorian Spanish only (`lang="es-EC"`), `tú`/`ustedes` form, adhering strictly to `docs/copy-guide.md` and `docs/sdd/sdd.md` §5.2 (`R-C1`..`R-C11`).
- **Active Mission**: `V2-WAVE2-P2-P4-COMPONENTS-SEO` (Sprint v2 Wave 2 — Package V2-P2 UI Components and Package V2-P4 SEO/Schema/GEO per `.agents/ipc/041_gm_to_arch_core-web_v2_wave2_p2_p4.xml` and `docs/sdd/ui-refinement-sdd.md`).
- **Baseline Invariants & Immutability**:
  - `docs/sdd/sdd.md` (v1.0) is 100% read-only and MUST NOT be modified (byte-identical SHA-256).
  - Package V2-P1 Foundation is 100% complete and certified (`p0` 5/5, `p1` 43/43 tests GREEN).
  - All v1 binding invariants remain strictly active: Spanish `es-EC` only, official WhatsApp `+593 99 920 1024` / `+593999201024`, zero banned words, and strict fact-gating (`isRenderable`/`isSchemaEligible`).
  - Sprint v2 Wave 2 implements the APG disclosure header navigation, footer sitemap, visible breadcrumbs, rock-shape frames, card climb motion, section color utilities, and the updated `gymWithStoreSchema()` for `/tienda-escalada-quito`.

### 1.2 Domain Boundary Enforcement (`DOMAIN BOUNDARY ENFORCEMENT`)
- **Active V2-P2 & V2-P4 Exclusive File Lock (`041_gm_to_arch_core-web_v2_wave2_p2_p4.xml`)**:
  - `docs/core-web-architecture.md` (this specification document)
  - `site/src/components/Header.astro`
  - `site/src/components/Footer.astro`
  - `site/src/components/Card.astro`
  - `site/src/components/Hero.astro`
  - `site/src/components/Breadcrumb.astro` (NEW component)
  - `site/src/components/RockShape.astro` (NEW component)
  - `site/src/styles/global.css`
  - `site/src/lib/seo.ts`
  - `site/src/components/SeoHead.astro`
  - `site/src/pages/llms.txt.ts`
  - `site/public/robots.txt`
  - `site/tests/p2-p4-components-seo.test.ts`
- **Forbidden Paths in V2-P2 & V2-P4 (Zero Mutation Tolerance)**:
  - `site/src/content/**` (Lock exclusivo de Pod Content & FAQ para V2-P3)
  - `site/src/pages/*.astro` (Reservado para Wave 3 Page Assembly V2-P5)
  - `site/src/data/**` (Asentado en V2-P1 — read-only)
  - `docs/sdd/sdd.md` (Línea base v1 inmutable)
  - `wireframes/**`, `wireframes copy/**`, `Brand-docs-do-not-upload-anywhere/**`

---

## 2. Data Models, Schemas & Storage Contracts

### 2.1 Navigation & Breadcrumb Data Models
Components consume `HEADER_NAV`, `HEADER_CTA`, and `FOOTER_SITEMAP` from `site/src/data/navigation.ts`:
- `HEADER_NAV`: Array of `NavItem` (`NavLink` or `NavGroup`).
  - `NavGroup 'escalar'`: label `'Escalar'`, children: `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`.
  - `NavLink`: `/danza-aerea`, `/muro-movil`.
  - Zero home link in header nav (logo handles `/`).
- `HEADER_CTA`: `{ href: '/contacto', label: 'Contacto' }`.
- `FOOTER_SITEMAP`: Array of all 8 canonical routes (`/`, `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`, `/danza-aerea`, `/muro-movil`, `/contacto`).

### 2.2 SEO & Structured Data Contract (`site/src/lib/seo.ts`)
- **`gymWithStoreSchema(b: Business, siteUrl: string): JsonLd`**:
  Replaces legacy `storeSchema()`. Emits an `ExerciseGym` entity with a nested `department` of type `SportingGoodsStore`:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    "name": "La Colonia Centro Integral de Escalada",
    "url": "https://lacolonia.yurakchalen.com/",
    "telephone": "+593999201024",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas",
      "addressLocality": "Quito",
      "addressCountry": "EC"
    },
    "department": {
      "@type": "SportingGoodsStore",
      "name": "Tienda de escalada La Colonia",
      "url": "https://lacolonia.yurakchalen.com/tienda-escalada-quito",
      "telephone": "+593999201024",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas",
        "addressLocality": "Quito",
        "addressCountry": "EC"
      },
      "keywords": "pies de gato, magnesio, arneses, cuerdas y mosquetones"
    }
  }
  ```
  - **Zero E-Commerce Invariant**: Zero nodes of type `Product`, `Offer`, or `AggregateOffer` on the store entity.
- **`breadcrumbSchema(route: RoutePath, siteUrl: string): JsonLd`**:
  Maps `'/tienda-escalada-quito'` to Position 2 with `name: 'Tienda de escalada en Quito'`.

### 2.3 GEO Crawl Asset Contract (`site/src/pages/llms.txt.ts`)
The store entry in `buildLlmsTxt` MUST read:
`'Tienda de escalada (física, dentro del gimnasio; sin tienda online): pies de gato, magnesio, arneses, cuerdas y mosquetones — https://lacolonia.yurakchalen.com/tienda-escalada-quito'`
All canonical URLs updated to replace `/outdoor-store` with `/tienda-escalada-quito`. Zero occurrences of `"Outdoor Store"`.

---

## 3. Interface & API Contracts

### 3.1 Header Navigation Component (`site/src/components/Header.astro`)
- **WAI-ARIA APG Disclosure Navigation Pattern**:
  - Top-level item for `escalar` is a `<button type="button" class="nav-disclosure-btn" id="nav-escalar-btn" aria-expanded="false" aria-controls="nav-escalar-panel">`.
  - Submenu `<ul id="nav-escalar-panel" class="nav-disclosure-panel">` contains plain `<a>` links for `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`.
  - Top-level plain links for `/danza-aerea` and `/muro-movil`.
  - Header CTA button: `<a href="/contacto" class="btn btn-contacto">Contacto</a>`.
  - **Fail-Open Accessibility**: Without JS, the disclosure panel links remain rendered in the DOM and visible/accessible.
  - **Keyboard & Behavior**: Enter/Space toggles disclosure; Esc closes panel and returns focus to `#nav-escalar-btn`.
  - **Client Script Budget**: Vanilla `<script>` total <= 2048 bytes uncompressed.

### 3.2 Footer Component (`site/src/components/Footer.astro`)
- Renders the full 8-route site map from `FOOTER_SITEMAP`:
  `<nav aria-label="Mapa del sitio" class="footer-sitemap"><h3>Mapa del sitio</h3><ul>...</ul></nav>`.
- Renders `NapBlock`, official Instagram link, official slogan `VIVE / RESPIRA / ESCALA / REPITE`, copyright, and floating mobile WhatsApp FAB.

### 3.3 Breadcrumb Component (`site/src/components/Breadcrumb.astro`)
- Visible navigation landmark:
  ```astro
  ---
  export interface BreadcrumbItem {
    label: string;
    href?: string;
  }
  export interface Props {
    items: BreadcrumbItem[];
  }
  const { items } = Astro.props;
  ---
  <nav aria-label="Migas de pan" class="breadcrumb">
    <ol class="breadcrumb-list">
      {items.map((item, index) => (
        <li class="breadcrumb-item">
          {item.href && index < items.length - 1 ? (
            <a href={item.href}>{item.label}</a>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </li>
      ))}
    </ol>
  </nav>
  ```

### 3.4 RockShape Component (`site/src/components/RockShape.astro`)
- Organic container for photo slots:
  - Standard variant: `border-radius: var(--border-radius-blob); border: 4px solid var(--color-charcoal); box-shadow: 6px 6px 0 var(--color-charcoal); overflow: hidden; background: var(--color-white);`.
  - Hero variant (`variant="hero"`): At `@media (min-width: 768px)`, applies `border-radius: var(--border-radius-blob-hero);` and height `clamp(560px, 78vh, 740px);`.
  - Displays placeholder text (`<p class="rock-placeholder">{placeholder}</p>`) when `src` is absent, or `<img ...>` with explicit Spanish `alt` when `src` is provided.

### 3.5 Card Motion (`site/src/components/Card.astro`)
- Enforces wireframe climb hover:
  ```css
  .card {
    transition: transform .3s ease;
  }
  .card:hover,
  .card:focus-within {
    transform: translateY(-5px) rotate(-1deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .card {
      transition: none;
      transform: none;
    }
    .card:hover,
    .card:focus-within {
      transform: none;
    }
  }
  ```

### 3.6 Section Color Rhythms (`site/src/styles/global.css`)
- Wireframe section utilities:
  - `.bg-dark`: `background-color: var(--bg-dark); color: var(--text-on-dark);` with headings `h1, h2, h3, h4 { color: var(--color-yellow); }`.
  - `.bg-yellow`: `background-color: var(--bg-energy); color: var(--text-on-yellow);`.
  - `.bg-alt`: `background-color: var(--bg-warm); color: var(--text-on-light);`.

---

## 4. Security, Asset & Design System Invariants

1. **Brand Token Integrity**: Zero arbitrary hex colors. Colors strictly consume `--color-yellow`, `--color-orange`, `--color-brown`, `--color-lilac`, `--color-charcoal`, `--color-white`.
2. **Reduced Motion Compliance**: Under `prefers-reduced-motion: reduce`, all transitions and transforms compute to `none` / 0s duration.
3. **No-JS Navigation Reachability**: All 8 pages remain plain `<a href>` links in server HTML reachable without client execution.

---

## 5. Resilience, Fallback & Error Boundaries

1. **Disclosure Fail-Open**: If JavaScript fails to load or is disabled, the disclosure panel displays expanded so all links remain reachable.
2. **Photo Slot Fallback**: Unpopulated photo slots render high-contrast placeholder text inside fixed-ratio containers, guaranteeing zero CLS.

---

## 6. Architectural Decision Records (ADRs)

- **ADR-V2-04: APG Disclosure Navigation Pattern**:
  Using a disclosure button (`aria-expanded`/`aria-controls`) rather than a complex ARIA menu pattern ensures semantic purity, screen-reader simplicity, and clean fail-open behavior without framework runtime.
- **ADR-V2-05: Departmental Schema Model (`gymWithStoreSchema`)**:
  Structuring the on-site physical store as a `department` of type `SportingGoodsStore` under `ExerciseGym` eliminates misleading e-commerce signals while maintaining local SEO relevance in Quito.

---

## 7. Gate 1 Review Checklist

- [x] SDD v2 `docs/sdd/ui-refinement-sdd.md` approved by Yurak Chalen (`2026-10-30`).
- [x] V2-P1 Foundation completed and certified (`IPC 040`).
- [x] Sprint v2 Wave 2 (V2-P2 + V2-P4) authorized by GM Brief (`IPC 041`).
- [x] Sprint v2 Wave 2 (V2-P2 UI Components & V2-P4 SEO Track) complete & certified, Code Audit APPROVED (`IPC code_verdict_core-web_v2_w2_r1.xml`, 98/98 tests GREEN across `p0`, `p1`, `p2-p4`).
- [x] Sprint v2 Wave 3 (V2-P5 Page Assembly) complete & certified, Code Audit APPROVED (`IPC code_verdict_core-web_v2_w3_r1.xml`, 142/142 tests GREEN across `p0`, `p1`, `p2-p4`, `p3`, `p5`).

---

## 8. Phase 02 Test-Writer Dispatch Briefing (`site/tests/p2-p4-components-seo.test.ts`)

### 8.1 Target Test File & Boundary Locks
- **Exclusive Target Test File**: `site/tests/p2-p4-components-seo.test.ts`
- **Settled Immutable Test Files (DO NOT TOUCH)**:
  - `site/tests/p0-scaffold.test.ts` (5 tests)
  - `site/tests/p1-data-contracts.test.ts` (43 tests)
- **Forbidden Directories for Test-Writer**:
  - `site/src/**`, `site/public/**`, `docs/sdd/sdd.md` (read-only for Test-Writer).

### 8.2 Mandatory Test Assertions Checklist (`SPEC-V2-W2-01` .. `SPEC-V2-W2-07`)

1. **`SPEC-V2-W2-01`: SEO Schema Builders (`gymWithStoreSchema` & Breadcrumbs)**:
   - `gymWithStoreSchema(business, siteUrl)`:
     * Returns `@context: 'https://schema.org'`.
     * Returns `@type: 'ExerciseGym'` with name, url, telephone, and address.
     * Nested `department` has `@type: 'SportingGoodsStore'`, url `${siteUrl}/tienda-escalada-quito`, and keywords `'pies de gato, magnesio, arneses, cuerdas y mosquetones'`.
     * Zero occurrences of `@type: 'Product'` or `@type: 'Offer'` on the store node.
   - `breadcrumbSchema('/tienda-escalada-quito', siteUrl)`:
     * Returns `BreadcrumbList` with Position 2 `name: 'Tienda de escalada en Quito'` and `item: `${siteUrl}/tienda-escalada-quito``.
2. **`SPEC-V2-W2-02`: GEO llms.txt & Crawl Assets**:
   - `buildLlmsTxt`:
     * Contains store line: `'Tienda de escalada (física, dentro del gimnasio; sin tienda online): pies de gato, magnesio, arneses, cuerdas y mosquetones — https://lacolonia.yurakchalen.com/tienda-escalada-quito'`.
     * Canonical routes list includes `'/tienda-escalada-quito'` and excludes `'/outdoor-store'`.
     * Zero occurrences of `"Outdoor Store"`.
3. **`SPEC-V2-W2-03`: Header Component APG Disclosure & Semantics (`Header.astro`)**:
   - Reads `site/src/components/Header.astro`:
     * Imports `HEADER_NAV` and `HEADER_CTA` from `'../data/navigation'`.
     * Contains disclosure button for 'Escalar' with `aria-expanded` and `aria-controls`.
     * Sublinks list contains `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`.
     * Contains CTA linking to `/contacto`.
     * Zero links labeled "Inicio" or pointing to `/` in `main-nav`.
     * Script content size is under 2048 bytes uncompressed.
4. **`SPEC-V2-W2-04`: Footer Component Sitemap (`Footer.astro`)**:
   - Reads `site/src/components/Footer.astro`:
     * Imports `FOOTER_SITEMAP` from `'../data/navigation'`.
     * Renders site map links to all 8 routes (`/`, `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`, `/danza-aerea`, `/muro-movil`, `/contacto`).
     * Renders official stacked slogan `VIVE`, `RESPIRA`, `ESCALA`, `REPITE`.
5. **`SPEC-V2-W2-05`: RockShape Component Structure (`RockShape.astro`)**:
   - Verifies `site/src/components/RockShape.astro` exists.
   - Applies `--border-radius-blob` token, 4px border, and playful shadow.
   - Supports hero variant with `--border-radius-blob-hero` and height clamp.
6. **`SPEC-V2-W2-06`: Breadcrumb Component Structure (`Breadcrumb.astro`)**:
   - Verifies `site/src/components/Breadcrumb.astro` exists.
   - Renders `<nav aria-label="Migas de pan" class="breadcrumb"><ol class="breadcrumb-list">`.
7. **`SPEC-V2-W2-07`: Card Climb Motion & Global Section Colors (`Card.astro` & `global.css`)**:
   - `Card.astro`: contains `transition: transform .3s ease` and hover/focus transform `translateY(-5px) rotate(-1deg)`.
   - `global.css`: defines `.bg-dark`, `.bg-yellow`, `.bg-alt`.

---

## 9. Sprint v2 Wave 3: Package V2-P5 Page Assembly Blueprint & TDD Specification

### 9.1 Architectural Mission & Scope Boundaries
- **Mission**: Assemble, refine, and connect all 8 page templates in `site/src/pages/*.astro` under the visual identity restoration guidelines, grouped disclosure navigation, breadcrumbs, photo slots contract, and route migration (`/outdoor-store` -> `/tienda-escalada-quito`).
- **Authority**: `docs/sdd/ui-refinement-sdd.md` (§3, §4, §6, §7, §9), `wireframes/style.css`, and GM Mission Dispatch (`.agents/ipc/050_gm_to_arch_core-web_v2_wave3_p5.xml`).
- **Allowed Mutation Paths for Wave 3**:
  - `docs/core-web-architecture.md`
  - `site/src/pages/*.astro` (`delete outdoor-store.astro`, `add tienda-escalada-quito.astro`, update existing 7 pages)
  - `site/src/assets/img/**`
  - `site/tests/p5-pages.test.ts`
- **Strictly Forbidden Mutation Paths (Read-Only)**:
  - `site/src/data/**` (Settled in V2-P1)
  - `site/src/content/**` (Settled in V2-P3)
  - `site/src/components/**` (Settled in V2-P2)
  - `site/src/lib/**` (Settled in V2-P1 / V2-P4)
  - `docs/sdd/sdd.md` (v1 Baseline — Immutable)
  - `wireframes/**`

### 9.2 Route Migration & Page Assembly Matrix
1. **Route Rename (`OD-10`)**:
   - `site/src/pages/outdoor-store.astro`: MUST be deleted from disk.
   - `site/src/pages/tienda-escalada-quito.astro`: MUST be created from disk.
   - Canonical URL: `https://lacolonia.yurakchalen.com/tienda-escalada-quito`.
   - Content Entry: `getEntry('pages', 'tienda-escalada-quito')`.
   - FAQ Entry: `getEntry('faq', 'tienda-escalada-quito')`.
   - SEO Schema: `gymWithStoreSchema(business, siteUrl)`, `breadcrumbSchema('/tienda-escalada-quito', siteUrl)`, `faqSchema(resolvedFaq)`.
   - Physical Store Layout: Reception counter inside gym, fronting Plaza de las Américas, zero online store/cart wording.

2. **Breadcrumb Landmark Wiring (`OD-11`, `AC-V2-07`)**:
   - Component: `import Breadcrumb from '../components/Breadcrumb.astro'`.
   - Visible on all 7 non-home pages: `<Breadcrumb items={[{ label: '<Page Name>' }]} />`.
   - Root home (`/`): Breadcrumb is NOT rendered.

3. **Visual Identity Restoration & Section Rhythm (`OD-12`, `R-VI-01`, `R-VI-02`)**:
   - Every page MUST break the monotonous "yellow hero + white + lilac" template:
     * `/` (Inicio): Hero (yellow copy + yellow photo stage), lema-band (charcoal `.bg-dark`), `.bg-yellow`, white, mascot-close (`.bg-yellow`).
     * `/cursos`: white, `.bg-alt` (lilac), `.bg-yellow`.
     * `/espacios`: 2 white, `.bg-dark` (charcoal), `.bg-yellow`.
     * `/planes`: white, `.bg-alt` (lilac), `.bg-dark` (charcoal).
     * `/danza-aerea`: white, `.bg-yellow`.
     * `/muro-movil`: white, `.bg-yellow`.
     * `/tienda-escalada-quito`: white, `.bg-dark` (charcoal).
     * `/contacto`: 2 white, faq.

4. **Photo Slot Contract & CLS Protection (`OD-14`, `AC-VI-11`)**:
   - Consume `PHOTO_SLOTS` from `site/src/data/photo-slots.ts`.
   - 11 defined slots with reserved aspect-ratio (`4 / 5`, `4 / 3`, `16 / 9`):
     * `home-hero` (`/`): Uses `RockShape` variant="hero" with `climber.jpg`, `loading="eager"`, `fetchpriority="high"`, `alt="Escaladora en el muro de La Colonia en Quito"`.
     * Non-home slots: Render frame (`rock-hero`, `rock`, `product-frame`) with `<p class="placeholder">` displaying exact Spanish placeholder copy. No broken `<img>` tags.
     * Fixed aspect-ratio guarantees CLS <= 0.1.

5. **Cross-Domain Store Linkage**:
   - `/espacios` MUST feature a direct internal link pointing to `/tienda-escalada-quito` (introducing the in-gym climbing shop).

6. **Defensive Language & Commercial Constraints (`OD-06`, `OD-07`, `OD-09`, `AC-02`)**:
   - Zero occurrences of banned words: `magnesia`, `soga`, `auto-belay`, `rocódromo`, `pax`, `100% seguro`.
   - Zero occurrences of e-commerce checkout terms: `carrito`, `checkout`, `comprar ahora`, `añadir al carrito`.
   - Zero unconfirmed pricing figures or legacy phones.

---

### 9.3 Phase 03 Test-Writer Dispatch Briefing (`site/tests/p5-pages.test.ts`)
- **Target File**: `site/tests/p5-pages.test.ts`
- **Mission**: Upgrade from v1 test cases to Sprint v2 Wave 3 assertions covering:
  1. `SPEC-P5-V2-01`: Route existence: `tienda-escalada-quito.astro` exists, `outdoor-store.astro` does NOT exist.
  2. `SPEC-P5-V2-02`: Static build output: `dist/tienda-escalada-quito/index.html` exists, `dist/outdoor-store/index.html` does NOT exist.
  3. `SPEC-P5-V2-03`: SEO & Headings: exactly one `<h1>`, meta description (120–160 chars), canonical URL matching `siteUrl + route`.
  4. `SPEC-P5-V2-04`: Schema JSON-LD: `gymWithStoreSchema` on `/tienda-escalada-quito`, `BreadcrumbList` on all non-home pages.
  5. `SPEC-P5-V2-05`: Visible Breadcrumb landmark: `<nav aria-label="Migas de pan">` present on 7 subroutes, absent on `/`.
  6. `SPEC-P5-V2-06`: Visual Rhythm: presence of wireframe section rhythm classes (`.bg-dark`, `.bg-yellow`, `.bg-alt`) matching SDD §9.1.
  7. `SPEC-P5-V2-07`: Photo Slots Contract: 11 slots rendered with reserved aspect-ratio; `home-hero` renders eager `climber.jpg`; placeholders render descriptive Spanish text.
  8. `SPEC-P5-V2-08`: Espacios cross-link to `/tienda-escalada-quito`.
  9. `SPEC-P5-V2-09`: Banned vocabulary, e-commerce terms, and legacy phones perimeter.
  10. `SPEC-P5-V2-10`: GEO Crawl assets (`robots.txt`, `llms.txt`, `sitemap-0.xml`).

---

### 9.4 As-Built Record & Wave 3 Certification
- **Status**: `COMPLETED & APPROVED` (Round 1 Code Audit).
- **Date**: `2026-10-30`.
- **Target Suite Telemetry**: `site/tests/p5-pages.test.ts` (10/10 GREEN, exit code 0).
- **Regression Suite Telemetry**:
  - `site/tests/p0-scaffold.test.ts` (5/5 GREEN)
  - `site/tests/p1-data-contracts.test.ts` (43/43 GREEN)
  - `site/tests/p2-p4-components-seo.test.ts` (50/50 GREEN)
  - `site/tests/p3-copy-faq.test.ts` (34/34 GREEN)
  - **Total**: **142/142 tests GREEN**.
- **Assembled Deliverables**:
  1. `site/src/pages/tienda-escalada-quito.astro`: Implemented canonical physical climbing store page with `gymWithStoreSchema`, `.store-features.bg-dark`, WhatsApp consultation CTA, zero e-commerce carts or products.
  2. `site/src/pages/outdoor-store.astro`: Permanently deleted.
  3. `site/src/pages/index.astro`: Eager `climber.jpg` in `RockShape` hero variant (`alt="Escaladora en el muro de La Colonia en Quito"`), `.lema-band.bg-dark`, `.community-section.bg-yellow`, zero breadcrumbs.
  4. Non-Home Pages (`cursos.astro`, `espacios.astro`, `planes.astro`, `danza-aerea.astro`, `muro-movil.astro`, `contacto.astro`):
     - Visible `<Breadcrumb items={[{ label: '...' }]} />` rendered as semantic `<nav aria-label="Migas de pan">`.
     - Wireframe section color rhythms restored (`.bg-dark`, `.bg-yellow`, `.bg-alt`), with >= 4 charcoal sections across the site.
     - 11 photo slots wired from `PHOTO_SLOTS` with reserved aspect-ratio and descriptive Spanish placeholders.
     - Cross-domain store link placed in `espacios.astro` pointing to `/tienda-escalada-quito`.
- **Verdicts**:
  - Gate 2: `PASS` (`docs/audits/gate2-core-web.md`, IPC `053_gate2_verdict_core-web_v2_w3_r1.xml`).
  - Code Audit: `APPROVED` (`docs/audits/code-audit-core-web.md`, IPC `code_verdict_core-web_v2_w3_r1.xml`).

---

## 10. Sprint v2 Wave 4 Architecture: Package V2-P6 (QA, CI & Release Gates)

### 10.1 Mission Scope & Boundary Invariants
- **Mission**: `V2-WAVE4-P6-QA-CI-RELEASE-GATES` per GM dispatch `.agents/ipc/056_gm_to_coreweb_v2_wave4_p6_qa_ci.xml`.
- **Scope Authorization**:
  - Allowed paths: `site/scripts/qa/**`, `site/tests/p6-qa-gates.test.ts`, `site/reports/**`, `.github/workflows/**`, `CHANGELOG.md`, `README.md`, `docs/qa-core-web-v2-wave4-briefing.md`, `docs/core-web-architecture.md`.
  - Strictly Forbidden: `site/src/**` (settled across V2-P1..V2-P5; read-only lock), `docs/sdd/sdd.md` (immutable baseline).
  - Sovereign Production Lock (`OD-16`): Zero deployments to `lacolonia.yurakchalen.com` without explicit written sign-off from Yurak Chalen.

### 10.2 Quality Gate Architecture & QA Toolchain
The QA toolchain comprises 5 standalone executable Node ESM scripts in `site/scripts/qa/`, alongside an integrated compliance reporting engine and Vitest automated gate test suite:
1. `banned-words.mjs`:
   - Scans `src/` and `dist/` across `.astro`, `.ts`, `.css`, `.md`, `.yaml`, `.html`, `.txt`.
   - Enforces zero banned Argentine terms, zero false safety guarantees, zero hyperbolic marketing terms.
   - Enforces zero e-commerce perimeter terms (`carrito`, `checkout`, `comprar ahora`, `add to cart`, `tienda online`, etc., per `AC-V2-15`).
   - Scans for legacy phone numbers (`98 319 4361`, `98 471 9495`) and verifies official WhatsApp `+593999201024`.
2. `jsonld-validator.mjs`:
   - Validates JSON-LD schema across all 8 static pages in `dist/`.
   - Confirms valid JSON syntax and `@context: "https://schema.org"`.
   - Validates `BreadcrumbList` on all 7 non-home pages and absence on `/` (`AC-V2-05`).
   - Validates `ExerciseGym` with department `SportingGoodsStore` on `/tienda-escalada-quito` with zero `Product`/`Offer` nodes (`AC-V2-04`).
   - Asserts omission of `openingHoursSpecification` and `aggregateRating` during pending status (`OD-05`).
3. `link-checker.mjs`:
   - Crawls internal links across all 8 routes in `dist/`.
   - Asserts 0 broken internal links (404s).
   - Asserts 0 generic anchor phrases (`clic aquí`, `ver más`, `más información`).
   - Verifies 301 redirect `/outdoor-store /tienda-escalada-quito 301` in `_redirects` (`AC-V2-03`).
   - Verifies contextual store link on `/espacios` pointing to `/tienda-escalada-quito` (`AC-V2-10`).
   - Verifies complete eradication of `href="/outdoor-store"` across all built HTML (`AC-V2-13`).
4. `axe-audit.mjs`:
   - Audits WCAG 2.1 AA structural semantics and accessibility invariants.
   - Verifies single `<h1>`, skip-link targeting `#contenido`, semantic landmarks (`header[role=banner]`, `main#contenido`, `footer[role=contentinfo]`, `nav[aria-label]`).
   - Verifies `lang="es-EC"`, image dimensions (`width`, `height`, descriptive Spanish `alt`).
   - Enforces minified client JS budget <= 2048 bytes (`AC-V2-05`).
   - Verifies rock-shape frames (`.rock-shape`, `.rock-hero`, `.product-frame`) across pages (`AC-V2-06`).
   - Verifies card motion and reduced-motion guardrails (`AC-V2-07`).
   - Verifies section color rhythm (>= 4 charcoal `.bg-dark` sections across site) (`AC-V2-08`).
   - Verifies 11 photo slots with fixed aspect ratio (`AC-V2-09`).
5. `lighthouse-ci.mjs`:
   - Enforces Lighthouse budgets: CLS <= 0.1 on `/` and `/tienda-escalada-quito` (`AC-V2-10`).
   - Enforces SEO and crawler readiness: `robots.txt` AI user-agents, `sitemap-0.xml` with 8 routes, clean `llms.txt` without pending leaks (`AC-V2-12`, `AC-V2-13`).
   - Enforces typography self-hosting: `@fontsource/urbanist` present, zero Google Fonts external CDN requests (`AC-V2-14`).

### 10.3 Compliance Reporting Engine (`site/scripts/qa/run-ac-gates.ts`)
- Evaluates and aggregates all 35 acceptance criteria:
  - 20 v1 criteria (`AC-01` through `AC-20`).
  - 15 v2 criteria (`AC-V2-01` through `AC-V2-15`).
- Generates `site/reports/ac-compliance-report.json` with timestamp, summary metrics, and per-criterion status, description, and diagnostic evidence.

### 10.4 GitHub Actions CI Workflow (`.github/workflows/ci.yml`)
- Multi-gate verification pipeline:
  1. `actions/checkout@v4` & `actions/setup-node@v4` (Node.js 20).
  2. `npm ci` (clean dependency installation).
  3. `npx tsc --noEmit` (strict TypeScript validation).
  4. `npx astro check` (Astro component diagnostics).
  5. `npm run build` (production static build).
  6. QA Quality Gates:
     - `node scripts/qa/banned-words.mjs`
     - `node scripts/qa/jsonld-validator.mjs`
     - `node scripts/qa/link-checker.mjs`
     - `node scripts/qa/axe-audit.mjs`
     - `node scripts/qa/lighthouse-ci.mjs`
  7. `npx vitest run` (100% GREEN across all 6 test suites, >= 157 tests).

### 10.5 35 Acceptance Criteria Matrix (20 v1 + 15 v2)
| ID | Category | Description | Verification Method |
| :--- | :--- | :--- | :--- |
| `AC-01` | Release | Static distribution contains 8 HTML routes + robots.txt, llms.txt, sitemap | `run-ac-gates.ts` / `verify-geo.ts` |
| `AC-02` | Copy | Zero banned vocabulary words in dist/ and src/ | `banned-words.mjs` |
| `AC-03` | Copy | Ecuadorian Spanish only (lang="es-EC"), zero English sections | `axe-audit.mjs` |
| `AC-04` | A11y | Mobile, semantic and accessibility design invariants verified | `axe-audit.mjs` |
| `AC-05` | SEO | JSON-LD valid syntax and confirmed fact traceability | `jsonld-validator.mjs` |
| `AC-06` | Facts | No openingHoursSpecification while hours status is pending | `jsonld-validator.mjs` |
| `AC-07` | Facts | Equipo y seguridad absent from /espacios when gear facts unknown | `p5-pages.test.ts` / `run-ac-gates.ts` |
| `AC-08` | Facts | Safety block conditional rendering protocol implemented | `p5-pages.test.ts` / `run-ac-gates.ts` |
| `AC-09` | Facts | Day pass price unknown; no price text or offer schema emitted | `p5-pages.test.ts` / `run-ac-gates.ts` |
| `AC-10` | NAP | Official WhatsApp deep links; zero deprecated phone numbers | `scan-phones-nap.ts` / `banned-words.mjs` |
| `AC-11` | NAP | NAP canonical address verified across landmarks | `scan-phones-nap.ts` |
| `AC-12` | GEO | robots.txt contains AI crawler agents, Allow: / and Sitemap | `verify-geo.ts` |
| `AC-13` | GEO | llms.txt lists 8 page URLs with zero pending schedule or price leaks | `verify-geo.ts` |
| `AC-14` | SEO | Single h1 per page, meta description 120-160 chars, canonical present | `axe-audit.mjs` / `lighthouse-ci.mjs` |
| `AC-15` | SEO | FAQ items in JSON-LD match rendered summary questions 1:1 | `jsonld-validator.mjs` |
| `AC-16` | Links | Internal linking matrix compliant; zero broken internal links | `link-checker.mjs` |
| `AC-17` | Security | Brand docs Git protection via .gitignore and clean git index | `run-ac-gates.ts` |
| `AC-18` | A11y | Accessible landmarks and skip-link target #contenido | `axe-audit.mjs` |
| `AC-19` | Perf | Minimal client script payload (< 2KB non-LD scripts) | `axe-audit.mjs` / `lighthouse-ci.mjs` |
| `AC-20` | Copy | Standard climbing terminology present across domains | `run-ac-gates.ts` |
| `AC-V2-01` | Nav | Grouped header nav: Escalar disclosure with 4 sub-links, 2 top links, CTA; no Inicio | `p6-qa-gates.test.ts` |
| `AC-V2-02` | Footer | Footer site-map lists all 8 routes including /tienda-escalada-quito | `p6-qa-gates.test.ts` |
| `AC-V2-03` | Route | /outdoor-store returns 301 to /tienda-escalada-quito (_redirects) | `link-checker.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-04` | SEO | ExerciseGym + SportingGoodsStore schema on /tienda-escalada-quito (zero Product/Offer) | `jsonld-validator.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-05` | Nav | BreadcrumbList JSON-LD + visible nav aria-label="Migas de pan" on all 7 non-home pages | `jsonld-validator.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-06` | UI | Rock-shape frames (.rock-shape, .rock-hero, .product-frame) render on all 8 pages | `axe-audit.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-07` | UI | Card climb hover/focus motion (transform scale/translate + shadow) on Card.astro | `axe-audit.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-08` | UI | Section color rhythm restored (>= 4 charcoal sections across site: .bg-dark, .bg-yellow, .bg-alt) | `axe-audit.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-09` | Perf | 11 photo slots wired with fixed aspect-ratio (CLS <= 0.1); placeholders visible | `lighthouse-ci.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-10` | Links | Contextual store link on /espacios pointing to /tienda-escalada-quito | `link-checker.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-11` | Copy | WhatsApp CTA on /tienda-escalada-quito uses ctx=store message (no Outdoor Store) | `p6-qa-gates.test.ts` |
| `AC-V2-12` | GEO | llms.txt physical file updated with new route; no pending/unknown fact values | `lighthouse-ci.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-13` | SEO | sitemap includes /tienda-escalada-quito; excludes /outdoor-store | `lighthouse-ci.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-14` | Perf | Urbanist font self-hosted; Noyh/Outfit fallback; fontsource packages only | `lighthouse-ci.mjs` / `p6-qa-gates.test.ts` |
| `AC-V2-15` | Copy | Zero e-commerce vocabulary (cart, checkout, price, buy, add to cart) in dist/ | `banned-words.mjs` / `p6-qa-gates.test.ts` |

---

## 11. Sprint v3 Wave 1 Architecture: Package V3-P1 (Visual Soul & Components)

### 11.1 Master Specification Ingestion & Visual Law
- **Mission**: `V3-WAVE1-P1-VISUAL-SOUL` per GM brief `.agents/ipc/062_gm_to_coreweb_v3_wave1_visual_soul.xml` and SDD v3 Master `docs/sdd/techdebt-sdd.md`.
- **Sovereign Authority**: Established by Yurak Chalen (Lead Architect & Client).
- **Core Directive (Visual Universe is Law)**:
  - Technical requirements (SEO, GEO, AEO, WCAG AA, data contracts) must subordinate to and live inside the visual language of `wireframes/`.
  - Restore emotional, punchy copy and high-contrast color rhythm without destroying architectural gains (Header APG disclosure, `/tienda-escalada-quito` route, SEO schemas, single WhatsApp perimeter).
- **Scope Authorization (`062`)**:
  - Allowed: `site/src/pages/index.astro`, `site/src/components/Hero.astro`, `site/src/components/Footer.astro`, `site/src/styles/global.css`, `site/src/assets/brand/**`, `site/src/assets/img/**`, `site/tests/p5-pages.test.ts`, `docs/core-web-architecture.md`.
  - Forbidden: `site/src/data/**`, `site/src/lib/**`, `site/src/content/**`, `site/scripts/qa/**`.

### 11.2 Component & Layout Architecture
1. **Home Hero (`Hero.astro` + `index.astro`)**:
   - Implements two-column `.hero-split` with `.hero-copy` and `.hero-photo`.
   - Visual Headline: `Escala,<br>juega,<br>conecta.` in bold playful typography.
   - Organic subtitle/descriptor: `Centro Integral de Escalada en Quito`.
   - Paragraph: `El centro de escalada y boulder con más vibra de Quito. Ven a desafiar la gravedad con nosotros.`
   - Action Button Group: `Ver Promos` (secondary/outline linking to `/planes`) and `Empieza a Escalar` (primary orange linking to `/cursos`).
   - Media Container: `.rock-shape.hero-media` holding `climber.jpg` with organic border radius (`--border-radius-blob-hero`) and playful drop shadow.
2. **Lema Band (`.lema-band`)**:
   - Dark charcoal background (`var(--color-charcoal)`) rendering `assets/brand/isotipo-line-light.svg` in prominent dimensions (160x143).
   - Official mantra: `Vive · Respira · Escala · Repite` in large rhythmic typography (`.lema`).
3. **Bloque Amarillo («¿Por qué somos la bomba?»)**:
   - Full-width `.bg-yellow` section with centered heading `¿Por qué somos la bomba?`.
   - Three playful personality cards in `.grid-3`:
     * `Muros para todos`: `Desde el primerizo tembloroso hasta el experto escalador, tenemos rutas frescas armadas constantemente.`
     * `Comunidad brutal`: `No solo vienes a sudar, vienes a parchar, comer parrillada los lunes y hacer amigos.`
     * `Equipazo Petzl`: `Si tomas un curso, te prestamos todo el equipo Petzl para que no gastes una fortuna al empezar.`
4. **Plan Preview (`.plans-preview`)**:
   - Heading: `Un vistazo a nuestros planes`.
   - High-contrast card grid with prominent `.price-tag` elements:
     * `Pase Diario Libre`: `$7.50` (tarjeta clara). WhatsApp CTA.
     * `Viernes de Escalada`: `$5.00` (`.card.bg-dark` contrastante). WhatsApp CTA.
5. **Mascot Section (`.mascot-close.bg-yellow`)**:
   - Section with yellow background featuring `assets/brand/mascota.svg` and playful copy: `La colonia te espera`, `Ven a escalar, a parchar y a repetir`, with CTA to `/contacto`.
6. **Footer Ergonomics & Author Attribution (`Footer.astro`)**:
   - Sitemap restructured into 2 balanced columns (4 + 4 links) reducing vertical height.
   - Author attribution: `Diseñado por Yurak Chalen` linking to `https://yurakchalen.com`.
7. **Global Visual Utilities (`global.css`)**:
   - Wireframe layout classes (`.hero-split`, `.hero-copy`, `.hero-photo`, `.hero-media`, `.lema-band`, `.lema`, `.price-tag`, `.grid-2`, `.grid-3`, `.footer__signature`).

### 11.3 Acceptance Criteria Matrix (V3-P1)
| ID | Criterion | Verification Target |
| :--- | :--- | :--- |
| `AC-VR-01` | Home Hero renders wireframe headline `Escala, juega, conecta` + subtitle + 2 action buttons + rock-shape photo | `index.astro`, `Hero.astro`, `p5-pages.test.ts` |
| `AC-VR-02` | Home renders `.lema-band` with `isotipo-line-light.svg` and `Vive · Respira · Escala · Repite` | `index.astro`, `p5-pages.test.ts` |
| `AC-VR-03` | Home renders `.bg-yellow` section with `¿Por qué somos la bomba?` and 3 personality cards | `index.astro`, `p5-pages.test.ts` |
| `AC-VR-04` | Home renders plan preview with prominent `$7.50` and `$5.00` price tags | `index.astro`, `p5-pages.test.ts` |
| `AC-VR-05` | Home renders mascot section with `mascota.svg` and yellow background | `index.astro`, `p5-pages.test.ts` |
| `AC-VR-06` | Header retains APG disclosure `Escalar` with sublinks and Contacto CTA | `Header.astro`, `p5-pages.test.ts` |
| `AC-VR-07` | Footer sitemap structured in 2 columns (4 and 4 links), reducing vertical height | `Footer.astro`, `p5-pages.test.ts` |
| `AC-VR-08` | Footer renders `Diseñado por Yurak Chalen` with link to `https://yurakchalen.com` | `Footer.astro`, `p5-pages.test.ts` |
| `AC-VR-09` | Alternating section backgrounds (`.bg-dark`, `.bg-yellow`, `.bg-alt`) active across all 8 pages | `global.css`, `p5-pages.test.ts` |
| `AC-VR-REG` | All 142+ Vitest tests GREEN and `astro check` / `astro build` exit 0 | `vitest run`, `npm run check`, `npm run build` |





---

## 12. Sprint v3 Wave 1.1 Hotfix Architecture: Package V3-P1.1 (Copy Integration & Banned Word Purge)

### 12.1 Mission Context & Root Cause Analysis
- **Mission**: `V3-WAVE1.1-HOTFIX-COPY-INTEGRATION` per GM brief `.agents/ipc/068_gm_to_coreweb_v3_wave1_1_hotfix.xml`.
- **Predecessor & Triggers**:
  - `F1 (Frankenstein Concatenation)`: `index.astro` erroneously appended a raw `<div class="page-content">` block after the Mascot section, containing unstyled `FactBlock`, raw `<Content />` dump, and misplaced FAQ/links. Visual law strictly dictates that `.mascot-close` must be the absolute final section before `<Footer />`.
  - `F2 (Banned Vocabulary Leaks)`: The literal replication of raw wireframe draft copy introduced expressions forbidden by `docs/copy-guide.md` (§3B): `"somos la bomba"`, `"parchar"`, `"Comunidad brutal"`, and `"finde"`.
- **GM Sparring Addendum (A1–A10 Precedence)**:
  - `A1`: Distribute entity facts across `.why-us` cards (18 m cuerda, autoaseguro, boulder, Petzl en cursos) rather than overloading the Hero subtitle. Hero carries place + descriptor (`"Escalada en Quito, frente a Plaza de las Américas"` + `"Centro Integral de Escalada"`).
  - `A2`: Petzl equipment loan claim MUST be explicitly qualified to courses (`"en cursos"`). Zero daily pass gear loan claims.
  - `A3`: Full banned vocabulary purge across both source and built `dist/index.html`.
  - `A4`: Replace unvalidated `"premio sorpresa"` with `"Arranca el fin de semana."` + `"reto con premio"`.
  - `A5`: Mascot closing line echoes brand mantra: `"Vive, respira, escala, repite. El cupo se aparta por WhatsApp."`.
  - `A6`: Remove unvalidated `"parrillada los lunes"`.
  - `A7`: FAQ on Home is mandatory, rendered BEFORE `.mascot-close` inside a styled container (`.faq-home` / `.bg-alt`). FAQPage schema preserved.
  - `A8`: Zero hardcoded prices. Daily pass price is D3 unvalidated; rendered ONLY if confirmed in `business.ts`.
  - `A9`: Tests in `p5` and `p6` updated without weakening regression invariants.

### 12.2 Restructured Home Page Hierarchy
```mermaid
flowchart TD
    H["Hero.astro (variant='split')\nHeadline: 'Escala, juega, conecta.'\nSubtitle: 'Escalada en Quito, frente a Plaza de las Américas...'\nAction Buttons: Ver Promos / Empieza a Escalar\nMedia: .rock-shape holding eager climber.jpg"]
    --> L[".lema-band (bg-dark)\nIsotipo line-light (160x143)\nMantra: 'Vive · Respira · Escala · Repite'"]
    --> W[".why-us (bg-yellow)\nHeading: '¿Por qué La Colonia?'\nCard 1: Muros para todos (18 m cuerda, autoaseguro, boulder)\nCard 2: Comunidad de verdad (hacer panas, entrenar en equipo)\nCard 3: Equipazo Petzl (equipo Petzl certificado en cursos)"]
    --> P[".plans-preview\nHeading: 'Un vistazo a nuestros planes'\nCard 1: Pase Diario Libre (Pura escalada)\nCard 2: Viernes de Escalada (.card.bg-dark, reto con premio)\nCTAs: WhatsApp via buildWhatsAppLink()"]
    --> F[".home-faq (bg-alt)\nContainer with Faq.astro accordion\nTokens: border-3px-charcoal, shadow-playful"]
    --> M[".mascot-close (bg-yellow) — PAGE FINALE\nmascota.svg + 'La colonia te espera'\n'Vive, respira, escala, repite. El cupo se aparta por WhatsApp.'\nCTA: Reserva tu pase -> /contacto"]
    --> FOOTER["Footer.astro\n2-Column Sitemap + Craft Signature Yurak Chalen"]
```

### 12.3 Acceptance Criteria & Verification Matrix (Wave 1.1)

| ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-HF-01** | `index.astro` contains zero raw `<Content />`, zero raw `<div class="page-content">`, and zero misplaced blocks after Mascot. | `site/src/pages/index.astro`, `site/tests/p5-pages.test.ts` |
| **AC-HF-02** | Hero subtitle cleanly carries location and descriptor (`"frente a Plaza de las Américas"`, `"Centro Integral de Escalada"`). | `site/tests/p5-pages.test.ts` |
| **AC-HF-03** | `.why-us` cards fuse technical climbing entity facts: 18 m cuerda, autoaseguro, boulder, and Petzl qualified to `"en cursos"`. | `site/tests/p5-pages.test.ts` |
| **AC-HF-04** | ZERO banned words in source and `dist/index.html` (`somos la bomba`, `parchar`, `brutal`, `finde`, `pax`, voseo/argentinismos). | `site/tests/p5-pages.test.ts`, `site/tests/p6-qa-gates.test.ts` |
| **AC-HF-05** | `.mascot-close` is the absolute last section before `<Footer />`. FAQ accordion is rendered prior to Mascot. | `site/tests/p5-pages.test.ts` |
| **AC-HF-06** | Pure es-EC vocabulary, official NAP address, and single WhatsApp perimeter (`+593 99 920 1024`). | `site/tests/p5-pages.test.ts`, `site/tests/p6-qa-gates.test.ts` |
| **AC-HF-07** | Full test baseline GREEN (147+ tests), `astro check` (0 errors), `astro build` (8 static routes). | `vitest run`, `astro check`, `astro build` |

---

## 13. Sprint v3 Wave 1.2 Architecture: Package V3-P1.2 (Canonical SEO Hero for index.astro)

### 13.1 Mission Context & Sovereign Decision
- **Mission**: `V3-WAVE1.2-CANONICAL-SEO-H1` per GM brief `.agents/ipc/081_gm_to_coreweb_v3_wave1_2_canonical_seo_h1.xml` and Sovereign mandate `.agents/ipc/080_morphy_to_gm_wave1_2_canonical_seo_h1.xml`.
- **Baseline**: Commit `1a41950`, tag `v3-wave1.1-checkpoint` (Wave 1.1 accepted state + sealed SDD rectification). Clean RED is measured against this baseline tag.
- **Sovereign Invariant**: *"Los H1 no se venden, SEO es SEO sin comprometer la marca pero dejándonos subir a Top 1"*.
- **Canonical Contract (`docs/sdd/techdebt-sdd.md` §2.1 R-VR-01)**:
  - **Kicker / Descriptor**: `Centro Integral de Escalada · La Colonia` (renders in `.hero-descriptor` before `<h1>`).
  - **H1 (Topical authority & Local Pack anchor)**: `Escalada en Quito,<br>frente a Plaza de las Américas` (rendered plain text collapsing whitespace equals `Escalada en Quito, frente a Plaza de las Américas`).
  - **Subtitle (Commercial & Technical Keywords)**: `Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles.` (verbatim).
  - **Content Entry (`site/src/content/pages/index.md` frontmatter)**:
    - `h1`: `Escalada en Quito, frente a Plaza de las Américas`
    - `description`: Unique across 8 pages, 120-160 characters, contains `"escalada"` + `"Quito"` + `"Plaza de las Américas"` with proper es-EC accents, zero banned vocabulary. (Body, title, ogImage, factBlock remain 100% byte-identical to `v3-wave1.1-checkpoint`).

### 13.2 Preflight Findings & Spec Inversion (P1, P2, P5)
- **P1 (H1 Assertion Replacement)**: `site/tests/p5-pages.test.ts` previously asserted `Escala, juega, conecta` in `<h1>`. Test-Writer must replace this with the canonical SEO H1 assertion.
- **P2 (A1 Hero Negative Superseded by R-VR-01)**: Wave 1.1 GM Addendum A1 forbade `/18\s*m|autoaseguro/` in the Hero section to avoid fact cramming. Under Sovereign-sealed SDD R-VR-01, the Hero subtitle intentionally and explicitly carries these exact terms. A1 negative assertion in `p5-pages.test.ts` (L182) is superseded and replaced by an exact positive assertion for the canonical subtitle.
- **P5 (Kicker Tightening)**: Previous loose check `'Centro Integral de Escalada'` tightened to verify exact kicker `'Centro Integral de Escalada · La Colonia'` rendering before `<h1>`.

### 13.3 Acceptance Criteria Matrix (Wave 1.2)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-W12-01** | Rendered `dist/index.html` has exactly one `<h1>`; its text (br stripped, whitespace collapsed) equals `"Escalada en Quito, frente a Plaza de las Américas"`. | `site/tests/p5-pages.test.ts` |
| **AC-W12-02** | Kicker `.hero-descriptor` text equals `"Centro Integral de Escalada · La Colonia"` and renders BEFORE the `<h1>` inside the hero. | `site/tests/p5-pages.test.ts` |
| **AC-W12-03** | `.hero-subtitle` text equals `"Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles."` verbatim. | `site/tests/p5-pages.test.ts` |
| **AC-W12-04** | Zero occurrences of `"juega"`, `"más vibra"`, `"Centro Integral de Escalada en Quito"` in `dist/index.html` hero. | `site/tests/p5-pages.test.ts` |
| **AC-W12-05** | `site/src/content/pages/index.md` frontmatter `h1` = canonical plain-text H1; `description` is 120-160 chars, unique, proper accents; body/title/ogImage/factBlock byte-identical to `v3-wave1.1-checkpoint`. | `site/tests/p3-copy-faq.test.ts`, `p5-pages.test.ts` |
| **AC-W12-06** | All Wave 1.1 guarantees hold: banned-vocabulary scan, Petzl "en cursos", FAQ before `.mascot-close`, Mascot last before Footer, no unconfirmed prices. | `site/tests/p5-pages.test.ts`, `site/tests/p6-qa-gates.test.ts` |
| **AC-W12-07** | Full vitest suite GREEN (≥174 tests), `astro check` 0 errors, `astro build` exit 0. | `vitest run`, `astro check`, `astro build` |

---

## 14. Sprint v3 Wave 2 Architecture: Package V3-P2 (Dual-Hierarchy Hero, Design Token Hygiene & Interior Pages Harmonization)

### 14.1 Mission Context & Sovereign Decision
- **Mission**: `V3-WAVE2-DUAL-HERO-TOKENS-INTERIOR` per GM brief `.agents/ipc/089_gm_to_coreweb_v3_wave2_launch.xml` and Sovereign mandate `.agents/ipc/088_morphy_to_gm_launch_v3_wave2.xml`.
- **Baseline**: Commit `8d05e80`, tag `v3-wave1.2-checkpoint` (Wave 1.2 Gate 3 Approved state). Clean RED is measured against this baseline tag.
- **Sovereign Directive**: Implement the Dual-Hierarchy Hero on `index.astro`, eradicate redundant token aliases per SDD R-TD-03, deduplicate CSS across interior pages into `global.css`, and harmonize interior visual rhythms while maintaining strict pricing and vocabulary invariants.

### 14.2 Dual-Hierarchy Hero Architecture
- **Semantic Structure**:
  To reconcile topical SEO authority with the playful brand soul of La Colonia, the single semantic `<h1>` on `index.astro` encapsulates both components:
  1. Compact Eyebrow / SEO Anchor: `<span class="hero-descriptor">Escalada en Quito · Frente a Plaza de las Américas</span>`
  2. Bold Playful Brand Headline: `<span class="hero-headline">Escala,<br>juega,<br>conecta.</span>`
- **Component Implementation (`Hero.astro`)**:
  - **Critical Invariant / Landmine**: `p2-p4-components-seo.test.ts` (L689) asserts `(heroContent.match(/<h1\b/g) || []).length === 1`. `Hero.astro` must contain **at most one literal `<h1` substring** in the entire file. Do NOT branch with multiple `<h1>` elements.
  - Template pattern:
    ```astro
    <h1 id="hero-title" class="hero-heading">
      {descriptor && <span class="hero-descriptor">{descriptor}</span>}
      <span class="hero-headline" set:html={h1} />
    </h1>
    ```
  - Styling: `.hero-descriptor` styled as `display: block` above `.hero-headline` inside `.hero-heading`.
- **Subtitle**: `"Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles."` (verbatim).
- **Spec Inversion (`SPEC-P5-V3-01`)**:
  - `p5-pages.test.ts` updates `SPEC-P5-V3-01` to assert that the single `<h1>` contains BOTH `.hero-descriptor` and `.hero-headline` ("Escala", "juega", "conecta").
  - The previous Wave 1.2 `not.toContain('juega')` check is removed (citing IPC 088 Dual-Hierarchy Mandate). `SPEC-P5-V3-01-SUB` (`index.md` frontmatter) is preserved intact.

### 14.3 Design Token Hygiene (SDD §3.1 R-TD-03)
- **Palette Consolidation in `site/src/styles/tokens.css`**:
  `:root` color variables reduced to strictly the 6 canonical brand colors:
  ```css
  --color-yellow: #FFF32A;
  --color-orange: #F37021;
  --color-brown: #A1490C;
  --color-lilac: #C0B6BB;
  --color-charcoal: #353939;
  --color-white: #FFFFFF;
  ```
- **Eliminated Aliases (9 tokens)**:
  `--bg-main`, `--bg-warm`, `--bg-energy`, `--bg-earth`, `--bg-dark`, `--text-on-light`, `--text-on-yellow`, `--text-on-dark`, `--text-on-dark-muted`.
- **Replacement Map Across Codebase**:
  - `--bg-main` -> `--color-white`
  - `--bg-warm` -> `--color-lilac`
  - `--bg-energy` -> `--color-yellow`
  - `--bg-earth` -> `--color-brown`
  - `--bg-dark` -> `--color-charcoal`
  - `--text-on-light` / `--text-on-yellow` -> `--color-charcoal`
  - `--text-on-dark` -> `--color-white`
  - `--text-on-dark-muted` -> `--color-lilac`
- **Spec Inversion (`p0-scaffold.test.ts` L26-34)**:
  - Invert the 9 alias checks in `p0-scaffold.test.ts` to `expect(content).not.toContain(alias)` citing SDD R-TD-03 & IPC 088.
  - Positive assertions for all 6 `--color-*` tokens, typography, spacing, radius, and shadows remain active.
  - Assert zero occurrences of the 9 eliminated aliases across `src/styles/**`, `src/components/**`, and `src/pages/**`.

### 14.4 Interior Pages Harmonization & CSS Deduplication (SDD §3.2 R-TD-04)
- **CSS Deduplication into `site/src/styles/global.css`**:
  Extract repeated scoped classes from interior page `<style>` blocks into `global.css`:
  - `.page-content`, `.section-container`, `.cards-grid`, `.photo-slot-hero`, `.photo-placeholder`, `.internal-links`, `.internal-links-list`.
- **Visual Rhythm Harmonization**:
  Ensure `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito` reflect wireframe contrast:
  - Alternating `.bg-yellow` and `.bg-dark` (or `.bg-alt`) sections.
  - `.rock-shape` photo frames.
  - `<Breadcrumb />` and `<Faq />` present on all 4 pages.
- **Contract & Price Discipline**:
  - `site/src/data/business.ts` is strictly READ-ONLY.
  - Prices on `/planes` and `/cursos` read exclusively from `business.ts` via `PriceTable.astro` / `isRenderable()`.
  - Zero hardcoded unconfirmed dollar figures (`$7.50`, `$5.00`, `$8.00`, `$90`, `$110`) in markup.
  - Zero banned words (`"somos la bomba"`, `"parchar"`, `"comunidad brutal"`, `"finde"`, `"pax"`, `"parrillada"`, `"premio sorpresa"`).
  - Petzl gear loan strictly qualified to courses (`"equipo Petzl certificado en cursos"`).

### 14.5 Acceptance Criteria Matrix (Wave 2)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-W2-01** | Dual-Hierarchy Hero on `/`: single `<h1>` contains `.hero-descriptor` ("Escalada en Quito · Frente a Plaza de las Américas") and `.hero-headline` ("Escala,<br>juega,<br>conecta."); subtitle verbatim; `Hero.astro` has exactly 1 `<h1` substring. | `site/src/pages/index.astro`, `site/src/components/Hero.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W2-02** | Token Hygiene (R-TD-03): `tokens.css` defines the 6 canonical `--color-*` tokens and 0 of the 9 legacy aliases; 0 occurrences of those 9 aliases across `src/styles/**`, `src/components/**`, `src/pages/**`. | `site/src/styles/tokens.css`, `site/tests/p0-scaffold.test.ts` |
| **AC-W2-03** | CSS Deduplication (R-TD-03): Shared interior layout classes live in `global.css` instead of duplicated `<style>` tags in interior `.astro` pages. | `site/src/styles/global.css`, `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W2-04** | Interior Pages Harmonization: `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito` render both `.bg-yellow` and `.bg-dark` bands, `.rock-shape` frames, `<Breadcrumb />`, and `<Faq />`. | `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W2-05** | Petzl & Pricing Discipline: `/cursos` qualifies Petzl loan to `"en cursos"`; zero hardcoded unconfirmed prices; `business.ts` untouched; zero banned vocabulary across all 8 routes. | `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts`, `site/tests/p6-qa-gates.test.ts` |
| **AC-W2-06** | Full Vitest suite 100% GREEN (all 6 test files), `npx astro check` 0 errors, `npm run build` exits 0. | `vitest run`, `astro check`, `astro build` |

---

## 15. Sprint v3 Wave 2.5 Architecture: Package V3-P2.5 (FAQ Orange Badge & Gray Cement Slab Eradication)

### 15.1 Context & Sovereign Directives
- **Mission**: `V3-WAVE2.5-VISUAL-POLISH-FAQ-AND-BG-CLEANUP` per GM brief `.agents/ipc/097_gm_to_coreweb_v3_wave2_5_visual_polish.xml` and Sovereign mandate `.agents/ipc/096_morphy_to_gm_launch_v3_wave2_5_visual_polish.xml`.
- **Baseline**: Commit `5ac714f`, tag `v3-wave2-checkpoint`. Clean RED is measured against this baseline tag.
- **Sovereign Invariant**: Pure white canvas for FAQ and content cards; zero gray cement slabs (`#C0B6BB` / `--color-lilac`) used as full-bleed or card backgrounds; restore signature wireframe orange `"+"` / `"\2212"` badge on FAQ questions.

### 15.2 Directive DIR-W2.5-01: FAQ Component Visual Polish (`site/src/components/Faq.astro`)
- **Default Marker Suppression**: `<summary class="faq-question">` hides native browser disclosure triangles via `list-style: none` and `::-webkit-details-marker { display: none }`.
- **Interactive Orange Badge (`.faq-question::after`)**:
  - `content: "+"`
  - `display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto;`
  - Dimensions: `width: 2rem; height: 2rem;`
  - Palette: `background-color: var(--color-orange); color: var(--color-charcoal); border: 2px solid var(--color-charcoal); border-radius: var(--border-radius-sm);`
  - Typography: `font-family: var(--font-heading); font-weight: 700; font-size: 1.25rem; line-height: 1;`
  - Transition: `transition: transform 0.15s ease;`
- **Open State Accordion (`.faq-item[open]`)**:
  - Question header: `.faq-item[open] > .faq-question` has `background-color: var(--color-yellow); color: var(--color-charcoal); border-bottom: 3px solid var(--color-charcoal); border-radius: var(--border-radius-sm) var(--border-radius-sm) 0 0;`
  - Badge text: `.faq-item[open] > .faq-question::after` renders `content: "\2212"` (minus sign).
- **Focus & Hover States**:
  - `.faq-question:focus-visible` with `outline: 3px solid var(--color-orange); outline-offset: 3px;`
  - `.faq-item:hover` with `box-shadow: var(--shadow-hover);`

### 15.3 Directive DIR-W2.5-02: Eradication of Gray Cement Slabs (Pure White Canvas)
- **Canvas Modernization in `site/src/styles/global.css`**:
  - `.bg-white` added to `global.css`.
  - **Landmine Avoidance (`p2-p4-components-seo.test.ts` L1045)**: L1045 asserts `expect(content).toContain('.bg-alt')`. Therefore, `.bg-alt` selector MUST be preserved and co-defined with `.bg-white`:
    ```css
    .bg-white,
    .bg-alt {
      background-color: var(--color-white);
      color: var(--color-charcoal);
    }
    ```
- **Home Page FAQ Clean Canvas (`site/src/pages/index.astro`)**:
  - Line 150 updated from `<section class="home-faq bg-alt"` to `<section class="home-faq bg-white"`.
  - `dist/index.html` and `index.astro` contain ZERO occurrences of `bg-alt`.
- **Complete Elimination of `--color-lilac` as Background**:
  - `FactBlock.astro`: `background-color: var(--color-white)`.
  - `global.css`: `.internal-links-list li` background changed to `var(--color-white)`.
  - `espacios.astro`: `.photo-slot-item` background changed to `var(--color-white)`.
  - The 7 interior `.astro` pages (`cursos`, `planes`, `espacios`, `tienda-escalada-quito`, `danza-aerea`, `muro-movil`, `contacto`) purge duplicated scoped layout rules from their `<style>` blocks.
  - Zero occurrences of `background-color:\s*var\(--color-lilac\)` or `background:\s*var\(--color-lilac\)` across styles, components, or pages.

### 15.4 Acceptance Criteria Matrix (Wave 2.5)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-W25-01** | FAQ Badge (DIR-W2.5-01): `Faq.astro` defines `list-style: none`, `::-webkit-details-marker { display: none }`, `.faq-question::after` with `content: "+"`, `background-color: var(--color-orange)`, `border: 2px solid var(--color-charcoal)`, `width: 2rem`, `height: 2rem`, open state `content: "\2212"` and `border-bottom: 3px solid var(--color-charcoal)`. | `site/src/components/Faq.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W25-02** | Home FAQ Pure White Canvas (DIR-W2.5-02): `index.astro` and `dist/index.html` render `<section class="home-faq bg-white"` and contain ZERO occurrences of `bg-alt`. | `site/src/pages/index.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W25-03** | Zero Gray Cement Slabs Across All 8 Routes (DIR-W2.5-02): `global.css` defines `.bg-white` and `.bg-alt` with `background-color: var(--color-white)`; ZERO occurrences of `background-color:\s*var\(--color-lilac\)` or `background:\s*var\(--color-lilac\)` in styles, components, pages, or dist HTML. | `site/src/styles/global.css`, `site/src/components/FactBlock.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W25-04** | True CSS Deduplication: The 7 interior `.astro` pages do not redeclare `.photo-slot-hero` or `.internal-links-list` in local `<style>` blocks. | `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W25-05** | Full Vitest suite 100% GREEN (all 6 test files), `npx astro check` 0 errors, `npm run build` exits 0. | `vitest run`, `astro check`, `astro build` |

---

## 16. Sprint v3 Wave 2.6 Architecture: Package V3-P2.6 (Brand Assets in public/, Favicons, Interior Page Visual Imagery & Exhaustive Href/Asset Audit)

### 16.1 Context & Sovereign Mandate
- **Mission**: `V3-WAVE2.6-ASSETS-IMAGES-ICONS-AND-HREFS-AUDIT` per GM brief `.agents/ipc/106_gm_to_coreweb_v3_wave2_6_images_icons_hrefs.xml` and Sovereign mandate `.agents/ipc/105_morphy_to_gm_launch_v3_wave2_6_images_icons_and_hrefs.xml`.
- **Baseline**: Commit `e44e426`, tag `v3-wave2.5-checkpoint`. Clean RED is measured against this baseline tag.
- **Sovereign Directive**: *"las imagenes siguen sin verse, que active su pod para que iconos y todos los href estén bien"*.
- **Root Cause Analysis**:
  1. `index.astro` requested `/assets/brand/isotipo-line-light.svg` and `/assets/brand/mascota.svg`, but the SVG files existed only in `site/src/assets/brand/` and were never exposed to root `site/public/assets/brand/`.
  2. No `<link rel="icon">` existed in `<head>`, and `/favicon.ico` returned 404.
  3. The 7 interior pages rendered wireframe text placeholders (`<p class="photo-placeholder">Foto de ...</p>`) inside `.photo-slot-hero` and `.photo-slot-item` containers with zero rendered `<img>` elements.
  4. `tienda-escalada-quito.md` referenced `/og/tienda-escalada-quito.jpg`, but only `/og/outdoor-store.jpg` existed in `site/public/og/`.

### 16.2 Directive DIR-W2.6-01: Brand Assets in `public/` & OG Images
- **Brand SVG Assets**:
  - Copy all 4 canonical SVG brand assets from `site/src/assets/brand/` (`mascota.svg`, `isotipo-line-light.svg`, `isotipo-line.svg`, `isotipo-color.svg`) into `site/public/assets/brand/`.
  - Guarantees that `/assets/brand/mascota.svg` and `/assets/brand/isotipo-line-light.svg` return HTTP 200 directly from static output `site/dist/assets/brand/`.
  - Preserves exact markup in `index.astro` so existing regression specs (`SPEC-P5-V3-02`, `SPEC-P5-V3-05`) remain green.
- **OG Image Resolution**:
  - Copy `site/public/og/outdoor-store.jpg` to `site/public/og/tienda-escalada-quito.jpg`.
  - Guarantees that 100% of `<meta property="og:image">` tags across all 8 routes resolve to valid images on disk.

### 16.3 Directive DIR-W2.6-02: Favicon & Head Web Icons
- Provide `site/public/favicon.svg` (copied from `isotipo-color.svg`) and a valid binary `site/public/favicon.ico`.
- In `site/src/layouts/BaseLayout.astro` inside `<head>`, register both icons:
  ```astro
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" href="/favicon.ico" />
  ```

### 16.4 Directive DIR-W2.6-03: Interior Page Visual Imagery
- **Real Imagery in Photo Slots**:
  - Replace `<p class="photo-placeholder">...</p>` across all 7 interior `.astro` pages (`cursos`, `planes`, `espacios`, `tienda-escalada-quito`, `danza-aerea`, `muro-movil`, `contacto`) with real rendered `<img>` elements.
  - Utilize available project photography (`site/src/assets/img/climber.jpg`, `site/public/og/*.jpg`, or assets copied into `site/src/assets/img/`).
  - Provide descriptive Spanish alt text matching `PHOTO_SLOTS` (`site/src/data/photo-slots.ts`), explicit width/height, `loading="lazy"`, and `decoding="async"`.
  - Remove `aria-hidden="true"` from photo containers now that accessible images are present.
- **Styling & Regression Guardrails in `site/src/styles/global.css`**:
  - Style child images within `.photo-slot-hero`, `.photo-slot-item`, and `.product-stage-slot`:
    `width: 100%; height: 100%; object-fit: cover; display: block; overflow: hidden;`
  - Retain selector names `.photo-slot-hero` and `.photo-placeholder` in `global.css` to satisfy immutable test `SPEC-P5-V3-12`.
  - Retain container classes `.photo-slot-hero.rock-shape` and `.rock-shape.photo-slot-item` on interior pages (`SPEC-P5-V3-13`).
  - Do NOT redeclare `.photo-slot-hero` or `.internal-links-list` in interior local `<style>` blocks (`SPEC-P5-V3-16`).

### 16.5 Directive DIR-W2.6-04: Automated Integrity Test Specifications
- **SPEC-P5-V3-17 (Brand Assets, Favicons & Interior Visual Imagery)**:
  - Assert existence and non-zero size of `site/public/assets/brand/{mascota,isotipo-line-light,isotipo-color}.svg`, `site/public/favicon.{svg,ico}`, and `site/public/og/tienda-escalada-quito.jpg`.
  - Assert all 8 built routes include favicon `<link>` tags in `<head>`.
  - Assert all 7 interior routes render real `<img>` elements in photo slots and zero `<p class="photo-placeholder">` elements.
- **SPEC-P5-V3-18 (Exhaustive `<img src>`, `og:image`, and `<a href>` Integrity Across 8 Routes)**:
  - Assert 100% of `<img src="...">` resolve to existing files in `site/dist/`.
  - Assert 100% of `og:image` meta tags resolve to existing files in `site/dist/og/`.
  - Assert 100% of `<a href="...">` resolve to canonical routes, valid in-page `#id` anchors, or approved external protocols (`wa.me`, `tel:`, `instagram`, `maps`, `yurakchalen.com`). Zero empty `href=""`, `href="#"`, `javascript:`, or `/outdoor-store`.

### 16.6 Acceptance Criteria Matrix (Wave 2.6)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-W26-01** | Brand Assets in `public/`: SVGs exist in `site/public/assets/brand/`; `/assets/brand/mascota.svg` and `isotipo-line-light.svg` return HTTP 200; `/og/tienda-escalada-quito.jpg` exists on disk. | `site/public/assets/brand/`, `site/public/og/`, `site/tests/p5-pages.test.ts` |
| **AC-W26-02** | Favicon & Head Icons: `favicon.svg` and `favicon.ico` present in `site/public/`; `<link rel="icon">` tags present in `<head>` across all 8 routes. | `site/src/layouts/BaseLayout.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W26-03** | Interior Visual Imagery: All 7 interior pages render real `<img>` elements in photo slots with non-empty Spanish alt text; zero `<p class="photo-placeholder">` in `dist/`. | `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts` |
| **AC-W26-04** | Exhaustive Link & Asset Audit: 100% of `<img src>`, `og:image`, and `<a href>` resolve to valid assets, routes, or protocols; 0 broken links, 0 broken images across all 8 routes. | `site/tests/p5-pages.test.ts` (`SPEC-P5-V3-18`) |
| **AC-W26-05** | Full Vitest suite 100% GREEN (all 6 test files, 183/183 tests), `npx astro check` 0 errors, `npm run build` exits 0. | `vitest run`, `astro check`, `astro build` |

---

## 17. Staging No-Index & Zero-Cache Governance Architecture (Sprint v3 Wave 2.7 / Package V3-STAGING-ENV)

### 17.1 Context & Sovereign Mandate
- **Mission**: `V3-STAGING-NOCACHE-AND-NOINDEX-GOVERNANCE` per GM brief `.agents/ipc/116_gm_to_coreweb_v3_staging_nocache_and_noindex.xml` and Morphy brief `.agents/ipc/115_morphy_to_gm_staging_nocache_and_noindex.xml`.
- **Sovereign Directive**: Yurak Chalen mandated:
  > *"Hey esta es pagina de pruebas quitale el indexado a web. y que el no guarde cache en navegador porque yo debo poder ver cada cambio"*
- **Architectural Challenge & Dual-Environment Invariant**:
  - The staging site (`https://test.yurakchalen.com`) is served via Cloudflare Tunnel from local port `8787` (`preview:staging`).
  - The production site (`https://lacolonia.yurakchalen.com`) is deployed to Cloudflare Pages/Workers via `wrangler deploy` using the static build in `site/dist/`.
  - **CRITICAL INVARIANT**: Any change to static source files (`site/public/robots.txt`, `site/public/_headers`, or static HTML templates) would corrupt production SEO on `lacolonia.yurakchalen.com`. Therefore, **all staging-specific no-index and zero-cache rules MUST be enforced at the runtime/server layer in `site/scripts/staging-server.mjs`**, leaving production static artifacts 100% indexable and properly cached.

### 17.2 Directive DIR-STG-01: Remove Web Indexing on Staging (`test.yurakchalen.com`)
1. **Module Contract (`site/scripts/staging-server.mjs`)**:
   - Zero-dependency Node HTTP module exporting `createStagingServer(distDir)`.
   - When run directly as CLI entrypoint (`node scripts/staging-server.mjs`), starts listening on `process.env.PORT || 8787` bound to `0.0.0.0`.
2. **HTTP Header Invariant**:
   - Every response served by `createStagingServer` across all status codes (200, 301, 404) and asset types (HTML, CSS, JS, SVG, WebP, JPG, PNG, ICO) MUST emit:
     `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`
3. **Dynamic Staging `/robots.txt`**:
   - When `GET /robots.txt` is requested, the staging server intercepts the request and serves dynamically:
     ```text
     User-agent: *
     Disallow: /
     ```
     with `Content-Type: text/plain; charset=utf-8`, overriding any static `robots.txt` in `distDir`.
4. **Dynamic In-Flight `<meta name="robots">` Injection**:
   - For all HTML responses (`Content-Type: text/html`), the server injects `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">` immediately after `<head>` or before `</head>` in the response buffer.
   - The underlying files in `site/dist/**/*.html` on disk remain pristine and indexable for production release.

### 17.3 Directive DIR-STG-02: Zero Browser & Edge Cache on Staging
1. **Strict Anti-Cache Response Headers**:
   - Every response served by `createStagingServer` MUST emit:
     - `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0`
     - `Pragma: no-cache`
     - `Expires: 0`
     - `Surrogate-Control: no-store`
     - `CDN-Cache-Control: no-store`
     - `Cloudflare-CDN-Cache-Control: no-store`
2. **Fresh Disk Reads (No In-Memory Caching)**:
   - On every incoming request, the server reads files directly from `distDir` using Node `fs.readFileSync` or `fs.createReadStream`.
   - Never cache file contents in Node process memory.
   - Never return `304 Not Modified` or parse client `If-None-Match` / `If-Modified-Since` headers. Every change built into `dist/` is instantly visible on the next request.
3. **Preservation of 301 Redirects**:
   - Handles `/outdoor-store` and `/outdoor-store/` -> 301 redirect to `/tienda-escalada-quito` with the same no-cache and no-index headers.
4. **Package Script Wiring**:
   - `site/package.json` adds script:
     `"preview:staging": "node scripts/staging-server.mjs"`
   - Preserves all existing npm scripts (`dev`, `build`, `preview`, `test`, `check`).

### 17.4 Directive DIR-STG-03: Automated Test Specifications in `site/tests/p5-pages.test.ts`
1. **`SPEC-P5-V3-19` (Staging Server No-Index & Disallow Robots Governance - DIR-STG-01)**:
   - Verifies `site/scripts/staging-server.mjs` exists on disk and `site/package.json` contains `"preview:staging": "node scripts/staging-server.mjs"`.
   - Imports `createStagingServer`, binds to an ephemeral port (`0`), and performs HTTP requests to `/`, `/cursos`, `/assets/brand/mascota.svg`, and `/robots.txt`.
   - Asserts `x-robots-tag` equals `'noindex, nofollow, noarchive, nosnippet'` across all routes and assets.
   - Asserts HTML response for `/` contains `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">`.
   - Asserts `GET /robots.txt` returns `Disallow: /` and does NOT contain `Allow: /`.
   - Closes ephemeral server cleanly.
2. **`SPEC-P5-V3-20` (Staging Zero-Cache Headers & Production SEO Preservation - DIR-STG-02)**:
   - Spins up `createStagingServer` on an ephemeral port.
   - Asserts headers on `/`, `/_astro/...` (or static SVG), and `/outdoor-store` (301 redirect):
     - `cache-control: no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0`
     - `pragma: no-cache`
     - `expires: 0`
     - `cdn-cache-control: no-store`
     - `cloudflare-cdn-cache-control: no-store`
   - Validates Production Static SEO Preservation:
     - `site/dist/index.html` on disk does NOT contain `<meta name="robots" content="noindex`.
     - `site/public/robots.txt` contains `Allow: /` and `Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml`.
     - `site/public/_headers` preserves immutable asset caching rules (`Cache-Control: public, max-age=31536000, immutable`).

### 17.5 Acceptance Criteria Matrix (Wave 2.7 / Staging Governance)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-STG-01** | Staging No-Index: `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` on all responses; `<meta name="robots" content="noindex...">` injected into HTML; `/robots.txt` returns `Disallow: /`. | `site/scripts/staging-server.mjs`, `SPEC-P5-V3-19` |
| **AC-STG-02** | Staging Zero-Cache: `Cache-Control: no-store...`, `Pragma: no-cache`, `Expires: 0`, `CDN-Cache-Control: no-store`, `Cloudflare-CDN-Cache-Control: no-store` on all responses; fresh file read on every request. | `site/scripts/staging-server.mjs`, `SPEC-P5-V3-20` |
| **AC-STG-03** | Production SEO Invariant: `site/dist/` HTML files on disk contain no `noindex`; `site/public/robots.txt` retains `Allow: /` and sitemap; `site/public/_headers` retains immutable asset caching. | `site/public/robots.txt`, `site/public/_headers`, `SPEC-P5-V3-20` |
| **AC-STG-04** | Package Wiring: `"preview:staging": "node scripts/staging-server.mjs"` added to `site/package.json`; all standard scripts preserved. | `site/package.json` |
| **AC-STG-05** | Regression Immunity: Full Vitest suite 100% GREEN (185/185 tests across 6 files), `npx astro check` 0 errors, `npm run build` exits 0. | `vitest run`, `astro check`, `astro build` |

---

## 18. Real WebP Photography Curation & Canonical SEO Alt Architecture (Sprint v3 Wave 2.8 / Package V3-P2.8)

### 18.1 Context & Sovereign Mandate
- **Mission**: `V3-WAVE2.8-REAL-PHOTOGRAPHY-CURATION-AND-SEO-ALT` per GM brief `.agents/ipc/124_gm_to_coreweb_v3_wave2_8_real_photography_curation.xml`.
- **Baseline**: `v3-wave2.7-staging-governance` (commit `0f28d8d`).
- **Sovereign Directive**: Yurak Chalen provided a curated library of 49 optimized WebP photographs and a canonical SEO alt manifest (`img/manifest.json`):
  > *"En la carpeta img vas a tener muchas imagenes nuevas. y un manifesto con alt para seo. La idea es poner las imagenes donde mejor correspondan. No hace falta ocupar todas simplemente son las opciones que tenemos"*
- **Architectural Principles**:
  - **Selective Asset Curation**: Copy **ONLY the 10 curated `.webp` files** from root `img/` into `site/public/assets/img/`. Do NOT copy all 49 candidate files into `site/public/`, preventing bundle/deployment bloat.
  - **Home Hero Immunity**: Keep `site/src/pages/index.astro` and `site/src/assets/img/climber.jpg` 100% untouched (`SPEC-P5-V3-01` asserts optimized `climber.*.webp` on `/`).
  - **Canonical SEO Alt Fidelity**: Every interior `<img>` MUST carry the exact Spanish SEO `alt` string from `img/manifest.json` (verified zero banned vocabulary violations under `AC-02` / `SPEC-P5-V3-10` / `SPEC-P6-01`).
  - **Production & Staging Invariants**: Zero changes to `site/src/data/**`, `site/src/lib/**`, `site/src/content/**`, `site/src/styles/tokens.css`, `site/public/robots.txt`, `site/public/_headers`, or `site/public/og/*.jpg` (OG meta images remain valid and intact).

### 18.2 Curated 10-Photo Mapping Matrix (`DIR-W2.8-01` & `DIR-W2.8-02`)

| Route | Source File | Photo Container | Curated WebP (`site/public/assets/img/...`) | Exact Canonical SEO `alt` (`img/manifest.json`) |
| :--- | :--- | :--- | :--- | :--- |
| `/cursos` | `site/src/pages/cursos.astro` | `.photo-slot-hero` | `la-colonia-muro-interior-ninos-clase.webp` | `Niños escalando en muro interior de La Colonia en Quito` |
| `/planes` | `site/src/pages/planes.astro` | `.photo-slot-hero` | `la-colonia-muro-exterior-quito-2.webp` | `Escaladores en muro exterior de La Colonia en Quito, Ecuador` |
| `/espacios` | `site/src/pages/espacios.astro` | `.photo-slot-item` (1: Boulder) | `la-colonia-muro-interior-escalada-boulder.webp` | `Escalada en muro interior del gimnasio La Colonia en Quito` |
| `/espacios` | `site/src/pages/espacios.astro` | `.photo-slot-item` (2: Entrenamiento) | `la-colonia-muro-exterior-quito.webp` | `Escalador en muro exterior de La Colonia en Quito, Ecuador` |
| `/espacios` | `site/src/pages/espacios.astro` | `.photo-slot-item` (3: Comunidad) | `la-colonia-comunidad-grupal-escalada-quito.webp` | `Grupo en La Colonia, Quito, con equipo de escalada en sala interior` |
| `/tienda-escalada-quito` | `site/src/pages/tienda-escalada-quito.astro` | `.photo-slot-hero` | `la-colonia-muro-interior-escalada-quetzal-2.webp` | `Equipos de escalada en La Colonia, Quito, para entrenamiento interior` |
| `/tienda-escalada-quito` | `site/src/pages/tienda-escalada-quito.astro` | `.product-stage-slot` | `la-colonia-muro-interior-escalada-quetzal-3.webp` | `Equipos de escalada en La Colonia, Quito, para entrenamiento interior` |
| `/danza-aerea` | `site/src/pages/danza-aerea.astro` | `.photo-slot-hero` | `la-colonia-danza-aerea-telas-interior.webp` | `Danza aérea en telas en La Colonia, Quito, dentro del gimnasio` |
| `/muro-movil` | `site/src/pages/muro-movil.astro` | `.photo-slot-hero` | `la-colonia-muro-movil-evento-quito.webp` | `La Colonia en Quito con muro móvil para eventos al aire libre` |
| `/contacto` | `site/src/pages/contacto.astro` | `.photo-slot-hero` | `la-colonia-muro-exterior-quito-5.webp` | `Muro exterior de La Colonia en Quito con escalador y equipo de mantenimiento` |

### 18.3 Directive Implementation Constraints
1. **Asset Deployment (`DIR-W2.8-01`)**:
   - Copy ONLY the 10 curated `.webp` files listed in §18.2 from `img/<filename>` to `site/public/assets/img/<filename>`.
   - Unused legacy placeholders (`site/public/assets/img/climber.jpg`, `site/public/assets/img/muro-externo.png`) may be kept or removed ONLY if zero tests or pages reference them (`SPEC-P5-V3-17` and `SPEC-P5-V3-18` must remain 100% GREEN).
2. **Interior Page Markup (`DIR-W2.8-02`)**:
   - Replace `src` and `alt` inside `.photo-slot-hero`, `.photo-slot-item`, and `.product-stage-slot` across the 7 interior `.astro` pages with `/assets/img/<curated-webp>` and exact manifest `alt`.
   - Retain `loading="lazy"`, `decoding="async"`, explicit positive `width` and `height` attributes on every interior `<img>`.
   - Preserve all layout container classes (`.photo-slot-hero.rock-shape`, `.rock-shape.photo-slot-item`, `.product-stage-slot`) and do NOT redeclare `.photo-slot-hero` or `.internal-links-list` in local `<style>` blocks (`SPEC-P5-V3-16`).
3. **Automated Test Specification (`DIR-W2.8-03` — `SPEC-P5-V3-21`)**:
   - Added exclusively in `site/tests/p5-pages.test.ts`.
   - Asserts all 10 curated `.webp` files exist in both `site/public/assets/img/` and `site/dist/assets/img/` with `size > 0`, and that `site/public/assets/img/` contains exactly 10 `.webp` files (not all 49).
   - Asserts each of the 7 built interior HTML routes in `site/dist/` renders its assigned curated `/assets/img/<webp>` `<img>` tag(s) with exact canonical SEO `alt` from `img/manifest.json` plus `loading="lazy"`, `decoding="async"`, `width`, and `height`.
   - Asserts none of the 7 interior photo slot containers fall back to generic `climber.jpg`, `muro-externo.png`, or `/og/*.jpg` placeholder images.

### 18.4 Acceptance Criteria Matrix (Wave 2.8)

| Criteria ID | Specification | Verification Target |
| :--- | :--- | :--- |
| **AC-W28-01** | Selective Curation: Exactly 10 curated `.webp` files copied to `site/public/assets/img/` and built into `site/dist/assets/img/` with `size > 0` (not all 49). | `site/public/assets/img/`, `SPEC-P5-V3-21` |
| **AC-W28-02** | Exact Manifest SEO Alt & WebP Wiring: All 7 interior pages render their assigned `/assets/img/*.webp` with exact `alt` from `img/manifest.json`, `loading="lazy"`, `decoding="async"`, `width`, and `height`. | `site/src/pages/*.astro`, `SPEC-P5-V3-21` |
| **AC-W28-03** | Zero Generic Fallbacks in Photo Slots: None of the 7 interior photo slot containers render `climber.jpg`, `muro-externo.png`, or `/og/*.jpg`. | `site/dist/**/index.html`, `SPEC-P5-V3-21` |
| **AC-W28-04** | Boundary & Home Immunity: `index.astro`, `site/src/data/**`, `site/src/lib/**`, `site/src/content/**`, `site/src/styles/tokens.css`, `site/public/robots.txt`, and `site/public/_headers` remain 100% untouched. | `git diff v3-wave2.7-staging-governance` |
| **AC-W28-05** | Regression Immunity: Full Vitest suite 100% GREEN (`186/186` tests across 6 files), `npx astro check` 0 errors, `npm run build` exits 0, `OD-16` enforced (no production deploy). | `vitest run`, `astro check`, `astro build` |






