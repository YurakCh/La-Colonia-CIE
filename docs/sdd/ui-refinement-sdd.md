# SPECIFICATION DEVELOPMENT DOCUMENT (SDD): Navigation Grouping, Visual Restoration & Physical Store Page (v2)

* **Document ID**: `docs/sdd/ui-refinement-sdd.md`
* **Status**: Gate 1 Approved — Ready for GM Pod Slicing
* **Target System**: La Colonia CIE website — `La-Colonia/site` (Astro static, Cloudflare Pages)
* **Design System Contract**: `site/src/styles/tokens.css` (semantic tokens) + `site/src/styles/global.css`; visual reference `wireframes/style.css` (approved wireframe, copied from test.yurakchalen.com/style.css)
* **Baseline**: `docs/sdd/sdd.md` (SDD v1, implemented and released; SHA-256 `3FCA3F05607A3AFD69A574562033283C3D7C9E1AF9814FE6C7652B5AD7763B46`). v1 is NOT modified by this document. Every v1 decision remains binding unless this document explicitly supersedes it (see §1.3).
* **Approvals**: Owner Yurak Chalen + Web Strategy experts (2026-10-30).

---

## 1. Executive Summary & Scope Boundaries

* **Problem Statement**:
  1. The v1 header renders 8 flat links plus a WhatsApp CTA (`site/src/components/Header.astro`), which wraps and overloads the bar; "Inicio" duplicates the logo link.
  2. Signature brand visuals from the approved wireframe (organic "rock shape" photo frames and the "climb" card hover) were lost by omission during v1 implementation (`Card.astro` has no transition; `Hero.astro` has no photo; `tokens.css` has no `--border-radius-blob`).
  3. `/outdoor-store` implies an e-commerce shop. Fact: there IS a physical store inside the gym and there is NO online store. The page must be repositioned as a local physical-store landing page targeting "tienda de escalada en Quito".
* **Target User**: Spanish-speaking (es-EC) climbers and prospective climbers in Quito, mostly on mobile, looking for classes, passes, spaces, or gear (pies de gato, arneses, magnesio).
* **In-Scope**:
  - D1: Grouped header navigation with an "Escalar" disclosure; footer site-map with all pages.
  - D2: Restored `.rock-shape` frames (generic + hero variant) and `.card` climb hover/focus motion.
  - D3: New route `/tienda-escalada-quito` replacing `/outdoor-store` (301), with schema, FAQ, internal links, `llms.txt`, sitemap and `WaContext` updates.
  - D4: `BreadcrumbList` on every non-home page (v1 `breadcrumbSchema` already exists in `site/src/lib/seo.ts`; MUST be verified/extended for the new route).
  - Test and QA-script updates required by the route rename.
* **Out-of-Scope (STRICTLY FORBIDDEN TO MODIFY)**:
  - `docs/sdd/sdd.md` (v1 baseline) — read-only, MUST remain byte-identical.
  - `Brand-docs-do-not-upload-anywhere/**`, `wireframes/**`, `wireframes copy/**` (read-only references).
  - `.agents/**` except new IPC files the GM writes per its own protocol.
  - Any online-commerce feature: cart, checkout, payments, product pages, prices (unless validated), `Product`/`Offer` schema for store items.
  - New languages, new routes beyond the 8, hosting change, phone/NAP value changes.

### 1.2 Retained v1 Decisions (binding)
Astro `output: 'static'`; Cloudflare Pages on `lacolonia.yurakchalen.com`; Spanish only (es-EC); phone/WhatsApp `+593 99 920 1024` (`+593999201024`); vocabulary "magnesio", "cuerda", "autoaseguro"; no Argentinisms (voseo, etc.); facts only from `site/src/data/business.ts` with `status` gating (`isRenderable`/`isSchemaEligible`); no invented facts.

### 1.3 Superseded v1 Items
| v1 item | v2 replacement |
| :--- | :--- |
| Route `/outdoor-store` (ROUTE_ENUM, sitemap, links) | `/tienda-escalada-quito`; `/outdoor-store` → 301 |
| Flat 8-link header incl. "Inicio" | Grouped nav (§2.2) |
| `storeSchema()` emitting standalone `Store` "La Colonia Outdoor Store" | `ExerciseGym` with `department` → `SportingGoodsStore` (§4) |
| WhatsApp `store` message mentioning "Outdoor Store" | New message (§4) |

---

## 2. End-to-End User Experience & Visual Architecture

### 2.1 User & System Flow
```mermaid
flowchart TD
  A[Any page] --> H{Header}
  H -->|logo| HOME[/]
  H -->|Escalar button: Enter/Space/click| D[Disclosure panel open]
  D --> C[/cursos] & P[/planes] & E[/espacios] & T[/tienda-escalada-quito]
  D -->|Esc| H
  H --> DA[/danza-aerea] & MM[/muro-movil]
  H -->|CTA| CO[/contacto]
  NOJS[JS disabled] -->|panel links present in server HTML, visible| T
  OLD[/outdoor-store] -->|301| T
  E -->|contextual link| T
  FAQ[FAQ: ¿Dónde compro pies de gato en Quito?] --> T
  T -->|CTA| WA[WhatsApp ctx=store] & REC[Visit reception]
  F[Footer site map: all 8 pages] --> HOME & C & P & E & T & DA & MM & CO
```

### 2.2 Spatial Wireframes (ASCII)
```text
DESKTOP >= 901px — header (sticky)
+-----------------------------------------------------------------------------+
| [isotipo] LA COLONIA          Escalar ▾   Danza Aérea   Muro Móvil  [Contacto]|
|           CENTRO INTEGRAL...                                        (CTA btn) |
+-----------------------------------------------------------------------------+
                                 | Cursos                     |  <- disclosure panel
                                 | Planes                     |     (ul of <a>, not a menu)
                                 | Espacios                   |
                                 | Tienda de escalada         |
                                 +----------------------------+

MOBILE <= 900px (320px min, no horizontal scroll)
+--------------------------------+
| [isotipo] LA COLONIA      [≡]  |   ≡ = existing mobile-toggle (44x44)
+--------------------------------+
| Escalar                  [▾]   |   expanded panel:
|   Cursos                       |     each row >= 44px tall
|   Planes                       |
|   Espacios                     |
|   Tienda de escalada           |
| Danza Aérea                    |
| Muro Móvil                     |
| [ Contacto  (full-width CTA) ] |
+--------------------------------+

NO-JS STATE: nav and Escalar sub-list render expanded/visible (all <a> reachable);
the toggle buttons are hidden or inert until JS enhances.

HOME HERO (>= 768px)                      HERO (< 768px)
+------------------------+--------------+ +--------------------------+
| H1                     |  /‾‾‾‾‾‾‾\   | | H1                       |
| subtitle               | (  photo   ) | | subtitle  [CTA] [link]   |
| [WhatsApp CTA] [link]  |  \_rock__/   | |   /‾‾‾‾‾‾\  rock photo   |
+------------------------+--------------+ |  ( photo  ) generic blob |
  height clamp(560px,78vh,740px)          +--------------------------+

/tienda-escalada-quito
+-----------------------------------------------------------------+
| Breadcrumb: Inicio › Tienda de escalada en Quito                 |
| H1: Tienda de escalada en Quito: pies de gato, arneses y magnesio|
| FactBlock (physical store inside the gym, NAP, hours)            |
| [rock-shape photo of store — ONLY if a real photo exists]        |
| Categories (cards): pies de gato | magnesio | arneses |          |
|                     cuerdas y mosquetones                        |
| CTA: "Consulta stock y talla en recepción o por WhatsApp" [WA]   |
| NapBlock (identical to GBP) | FAQ | internal links               |
+-----------------------------------------------------------------+

FOOTER (all pages)
+------------------------------------------------------------------+
| brand/slogan | Site map: Inicio, Cursos, Planes, Espacios,        |
|              | Tienda de escalada, Danza Aérea, Muro Móvil,       |
|              | Contacto  | NapBlock                               |
+------------------------------------------------------------------+
```

### 2.3 Ergonomics & Accessibility Contract (WCAG 2.1 AA)
* Navigation: `<nav aria-label="Principal">` containing plain `<a href>` elements in server-rendered HTML. "Escalar" is a `<button type="button" aria-expanded aria-controls="<panel-id>">` (WAI-ARIA APG Disclosure Navigation pattern). NO `role="menu"`, `menuitem`, or `menubar`.
* Keyboard: Enter/Space toggle the disclosure; Esc closes it and returns focus to the "Escalar" button; Tab order follows DOM; closing on focus-out SHOULD apply.
* Focus indicator visible on all interactive elements with contrast >= 3:1 against adjacent colors (WCAG 1.4.11); MUST NOT be clipped by `overflow: hidden` (rock shapes, cards).
* Sticky header MUST NOT obscure the focused element (use `scroll-padding-top` equal to header height; WCAG 2.2 2.4.11 as target).
* `aria-current="page"` on the active link; when the active page is inside "Escalar", the button SHOULD carry a visible "section active" style (not `aria-current`).
* Touch targets >= 44x44 px. No horizontal scroll at 320 px viewport.
* Heading hierarchy: one H1 per page; breadcrumb as `<nav aria-label="Migas de pan">` with `<ol>`.
* Motion: transform/opacity only, no infinite loops; under `prefers-reduced-motion: reduce` all transitions/animations are disabled (0 motion).
* Images: real `<img>` (via `astro:assets`) with Spanish `alt`; fixed `width`/`height` or `aspect-ratio`; CLS <= 0.1.

---

## 3. Data Architecture & Storage Contracts
* **Migrations & Schema**: No database. Static content changes only:
  - `site/src/content.config.ts`: `ROUTE_ENUM` replaces `'/outdoor-store'` with `'/tienda-escalada-quito'` (count stays 8).
  - Rename content: `src/content/pages/outdoor-store.md` → `tienda-escalada-quito.md`; `src/content/faq/outdoor-store.yaml` → `tienda-escalada-quito.yaml` (route field updated).
  - Add FAQ item `donde-compro-pies-de-gato-quito`, q: "¿Dónde compro pies de gato en Quito?" in `src/content/faq/espacios.yaml` (answer points to the physical store and links `/tienda-escalada-quito`; no prices, no brands unless authorized).
  - `src/data/business.ts`: `store.categories` (confirmed: pies de gato, magnesio, arneses, cuerdas y mosquetones) reused; `store.brands` stays `unknown` and MUST NOT render. Optional new fact `store.hours` with `status: 'unknown'` unless owner confirms it equals gym hours (see Open Questions).
  - `src/data/links.ts`: replace key/targets `/outdoor-store` → `/tienda-escalada-quito`; `/espacios` anchor e.g. "tienda de escalada en Quito: pies de gato, magnesio y arneses"; remove "Outdoor Store" wording from contexts.
  - `src/data/navigation.ts` (NEW): single source for header groups and footer site map.
* **Storage Lifecycle (images)**: Photos via `astro:assets` under `site/src/assets/img/**` (v1 §3.3 pipeline: AVIF/WebP, widths [480,768,1200,1600], `sizes` mandatory). Hero image `loading="eager"` + `fetchpriority="high"`; others lazy. If no real store photo exists, the store page renders without a photo (no stock imagery, no placeholders implying products). Remove orphaned assets only if unreferenced after the rename.
* **Redirects**: `site/public/_redirects` adds `/outdoor-store /tienda-escalada-quito 301` and `/outdoor-store/ /tienda-escalada-quito 301`.
* **Sitemap**: `@astrojs/sitemap` output MUST list exactly 8 URLs; `/outdoor-store` absent.

---

## 4. API & Interface Contracts
| Endpoint | Method | Auth | Request Payload / Params | Response Schema (2xx) | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/tienda-escalada-quito` | GET | none | — | 200 static HTML | 404 (Pages default) |
| `/outdoor-store` | GET | none | — | 301 → `/tienda-escalada-quito` | — |
| `/llms.txt` | GET | none | — | 200 `text/plain`; store line: "Tienda de escalada (física, dentro del gimnasio; sin tienda online): <categories> — /tienda-escalada-quito" | — |
| `/sitemap-index.xml` | GET | none | — | 200, 8 URLs | — |
| `https://wa.me/593999201024?text=` | external | — | `ctx=store` message | — | — |

* **Detailed Schemas (TypeScript / JSON)**:
```ts
// site/src/data/navigation.ts (new)
export interface NavLink { href: RoutePath; label: string; }
export interface NavGroup { id: 'escalar'; label: 'Escalar'; children: NavLink[]; } // Cursos, Planes, Espacios, Tienda de escalada
export type NavItem = NavLink | NavGroup;
export const HEADER_NAV: NavItem[];          // [Escalar group, Danza Aérea, Muro Móvil]
export const HEADER_CTA: NavLink;            // { href: '/contacto', label: 'Contacto' }
export const FOOTER_SITEMAP: NavLink[];      // all 8 routes incl. '/'

// site/src/lib/whatsapp.ts — WaContext union unchanged ('general'|'pase'|'promo'|'store'); message updated:
// store: 'Hola La Colonia, quiero consultar stock y talla en la tienda de escalada del gimnasio.'

// site/src/lib/seo.ts
export function breadcrumbSchema(route: RoutePath, siteUrl: string): JsonLd; // Inicio > <page name>; name for new route: 'Tienda de escalada en Quito'
export function gymWithStoreSchema(b: Business, siteUrl: string): JsonLd;     // replaces storeSchema()
```
```json
{
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  "name": "La Colonia Centro Integral de Escalada",
  "url": "https://lacolonia.yurakchalen.com/",
  "telephone": "+593999201024",
  "address": { "@type": "PostalAddress", "streetAddress": "<business.nap.streetAddress>", "addressLocality": "Quito", "addressCountry": "EC" },
  "department": {
    "@type": "SportingGoodsStore",
    "name": "<OPEN: store display name>",
    "url": "https://lacolonia.yurakchalen.com/tienda-escalada-quito",
    "telephone": "+593999201024",
    "address": "<same PostalAddress as parent>",
    "keywords": "pies de gato, magnesio, arneses, cuerdas y mosquetones"
  }
}
```
No `Product`, `Offer`, `AggregateOffer`, `priceRange` or `brand` on the store. `geo` and `openingHoursSpecification` only if the fact is schema-eligible (v1 rules). Relation to v1 `localBusinessSchema()` (`SportsActivityLocation`, `Organization`): the pod MUST keep one consistent `@id` for the business entity across pages; whether the home page `@type` also becomes `ExerciseGym` is an Open Question (default: add `ExerciseGym` to the existing type array, keep `@id`).

---

## 5. Normative Business Rules & Security Invariants (RFC 2119)
* **MUST**:
  - All nav destinations are plain `<a href>` in server HTML and reachable with JS disabled.
  - Disclosure follows APG (button + `aria-expanded` + `aria-controls`); Enter/Space/Esc behave per §2.3.
  - Nav client JS (header toggle + disclosure) <= 2 KB minified, uncompressed; no framework runtime.
  - Every page reachable in <= 1 click from home (header or home body/footer); footer lists all 8 pages on every page.
  - `BreadcrumbList` JSON-LD on every non-home page, matching the visible breadcrumb.
  - `.rock-shape`: `border-radius: var(--border-radius-blob)` with token `--border-radius-blob: 40% 60% 70% 30% / 40% 50% 60% 50%` in `tokens.css`; `overflow: hidden`; `border: 4px solid var(--color-charcoal)`; white background; `box-shadow: 6px 6px 0 var(--color-charcoal)`.
  - Hero variant at `min-width: 768px`: `border-radius: 46% 54% 42% 58% / 48% 40% 60% 52%`; height `clamp(560px, 78vh, 740px)`; img `object-fit: cover; object-position: 28% center`.
  - `.card`: `transition: transform .3s ease`; `:hover` and `:focus-within` → `transform: translateY(-5px) rotate(-1deg)`; none under reduced motion.
  - Store page H1 equivalent to "Tienda de escalada en Quito: pies de gato, arneses y magnesia" (final wording per §5.2 glossary — see Open Questions on "magnesia" vs "magnesio").
  - Store NAP rendered from `business.nap` and identical to the Google Business Profile listing.
  - Store CTA text: "Consulta stock y talla en recepción o por WhatsApp" (WhatsApp `ctx=store`).
  - `/espacios` links to `/tienda-escalada-quito`; the FAQ "¿Dónde compro pies de gato en Quito?" exists and links there.
  - `/outdoor-store` returns 301 to the new route; no internal link points to `/outdoor-store`.
  - All v1 rules (copy glossary, banned words, fact gating, phone) remain in force.
* **MUST NOT**:
  - Use `role="menu"`/`menuitem`, hover-only opening, or JS-injected nav links.
  - Render prices, a cart, "comprar online", "tienda online", "envíos", "agregar al carrito" or any e-commerce wording.
  - Render brand names/logos (e.g., files in `Brand-docs-do-not-upload-anywhere/LOGOS/**`) unless the owner records authorization in `business.ts` (`store.brands.status: 'confirmed'`).
  - Emit `Product`/`Offer` schema for store items.
  - Animate layout properties (top/left/width/height/margin) or use looping animations.
  - Clip focus outlines inside `overflow: hidden` containers (outline must sit on the focusable element outside the clipped box or use `outline-offset` inside a non-clipped wrapper).
  - Add a 9th sitemap URL or keep `/outdoor-store` in the sitemap.
  - Modify `docs/sdd/sdd.md`.
* **SHOULD**:
  - Close the disclosure on outside click and on focus leaving the nav.
  - Use the hero rock-shape on the home page and the generic rock-shape on other pages' featured photos, matching `wireframes/style.css`.
  - Preserve the v1 header WhatsApp affordance via the footer FAB (already present) so the header CTA can be "Contacto".

---

## 6. Failure Policy & Edge Resilience (Fail-Open vs. Fail-Closed)
| Condition | Behavior |
| :--- | :--- |
| JS fails/disabled | Fail-open: nav and Escalar links fully visible and usable (no hidden content). |
| Image missing at build | Fail-closed build error for referenced assets; for the store page, absence of a real photo = no photo block (not a placeholder). |
| Fact `unknown`/`pending` (brands, store hours, geo, prices) | Fail-closed: not rendered, not in JSON-LD, not in llms.txt; listed in `site/reports/missing-facts.json`. |
| NAP mismatch with GBP detected | Release blocked until owner confirms the canonical NAP. |
| Old URL `/outdoor-store` requested | 301 to `/tienda-escalada-quito`. |
| Nav JS budget > 2 KB or axe violation | QA gate fails; pod deliverable rejected. |

---

## 7. Acceptance Criteria & TDD Verification Contracts
* **AC-V2-01 No-JS navigation** — Given built HTML of any page, When parsed without executing scripts, Then `nav[aria-label="Principal"]` contains `<a href>` to `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`, `/danza-aerea`, `/muro-movil`, `/contacto`, and no link labeled "Inicio" in the header nav.
* **AC-V2-02 Disclosure semantics** — Given the header, Then the "Escalar" control is a `button` with `aria-expanded="false"` and `aria-controls` pointing to an existing id, and no element has `role="menu"` or `role="menuitem"`. When Enter/Space is pressed, Then `aria-expanded="true"` and the panel is visible; When Esc is pressed, Then it is `false` and focus is on the button.
* **AC-V2-03 aria-current** — Given `/planes`, Then exactly one header link has `aria-current="page"` with `href="/planes"`.
* **AC-V2-04 Ergonomics** — Given 320 px viewport, Then `document.scrollingElement.scrollWidth <= 320`; all nav targets >= 44x44 px; focused elements are not covered by the sticky header; axe reports 0 violations.
* **AC-V2-05 JS budget** — The emitted script(s) for header/nav total <= 2048 bytes minified.
* **AC-V2-06 Footer site map** — Every page's footer contains links to all 8 routes.
* **AC-V2-07 Breadcrumbs** — Every non-home page has a visible breadcrumb and a valid `BreadcrumbList` with 2 items whose last `item` equals the canonical URL.
* **AC-V2-08 Rock shape** — `tokens.css` defines `--border-radius-blob` with the exact value; the home hero photo element computes the hero border-radius at >= 768 px and height within [560px, 740px]; the hero `<img>` has non-empty Spanish `alt`, `loading="eager"`, `fetchpriority="high"`, width/height attributes.
* **AC-V2-09 Card motion** — `.card` computed `transition-property` includes `transform`; on hover/focus-within transform is `translateY(-5px) rotate(-1deg)`; with `prefers-reduced-motion: reduce` emulated, transform remains `none` and transition duration is 0.
* **AC-V2-10 CLS** — Lighthouse CLS <= 0.1 on `/` and `/tienda-escalada-quito` (mobile).
* **AC-V2-11 Store page** — Given `/tienda-escalada-quito`, Then one H1 contains "Tienda de escalada en Quito"; the 4 confirmed categories render; the CTA text "Consulta stock y talla en recepción o por WhatsApp" links to `wa.me/593999201024` with the store message; regex `/(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i` has 0 matches in main content.
* **AC-V2-12 Schema** — JSON-LD on the store page contains `ExerciseGym` with `department.@type = "SportingGoodsStore"` and identical address/telephone to the parent; 0 nodes of type `Product` or `Offer` on that page.
* **AC-V2-13 Redirect & sitemap** — `_redirects` contains `/outdoor-store /tienda-escalada-quito 301`; sitemap has exactly 8 `<loc>`; no built HTML contains `href="/outdoor-store"`; string "Outdoor Store" absent from built output and `llms.txt`.
* **AC-V2-14 Internal links & FAQ** — `/espacios` links to `/tienda-escalada-quito`; FAQ item "¿Dónde compro pies de gato en Quito?" present in `FAQPage` JSON-LD and visible HTML.
* **AC-V2-15 Regression** — All v1 ACs (AC-01..AC-20 per `site/scripts/qa/run-ac-gates.ts`) still pass after updating route references.

---

## 8. Authorized Dev Pod Topology & Dispatch Plan (For GM Agent)
Reuse recommendation: v1 pods `core-web` (P0/P1/P2/P4/P5/P6) and `content-faq` (P3) already hold this domain context — the GM SHOULD reuse them (`send`) rather than spawn new pods.

| Pod ID | Pod Name | Execution Order / Dependencies | Allowed Paths (`In-Scope`) | Forbidden Paths (`Out-of-Scope`) | Core Deliverable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| V2-P1 | Foundation: Routes, Data & Tokens | Wave 1 / — | `site/src/content.config.ts`, `site/src/data/**` (incl. new `navigation.ts`, `links.ts`), `site/src/lib/whatsapp.ts`, `site/src/styles/tokens.css`, `site/public/_redirects`, `site/tests/p1-data-contracts.test.ts`, `site/tests/p0-scaffold.test.ts` | `docs/sdd/sdd.md`, `site/src/components/**`, `site/src/pages/**`, `site/src/content/**`, brand-docs, wireframes | ROUTE_ENUM rename, nav data, link matrix, WA store message, `--border-radius-blob`, 301 redirect. |
| V2-P2 | UI Components (core-web) | Wave 2 / V2-P1 | `site/src/components/Header.astro`, `Footer.astro`, `Card.astro`, `Hero.astro`, new `Breadcrumb.astro`, new `RockShape.astro`, `site/src/styles/global.css`, `site/tests/p2-p4-components-seo.test.ts` (component cases) | `site/src/data/**`, `site/src/content/**`, `site/src/pages/**`, `site/src/lib/seo.ts` | Grouped disclosure nav (<=2 KB JS), footer sitemap, breadcrumb, rock-shape + hero variant, card motion, reduced-motion & focus rules. |
| V2-P3 | Copy & FAQ (content-faq) | Wave 2 / V2-P1 (parallel to V2-P2, V2-P4) | `site/src/content/pages/**` (rename `outdoor-store.md` → `tienda-escalada-quito.md`), `site/src/content/faq/**` (rename + new espacios FAQ), `site/tests/p3-copy-faq.test.ts` | `site/src/data/**`, `site/src/components/**`, `site/src/pages/**`, `site/src/lib/**` | Store page copy (H1, categories, CTA, no e-commerce wording), FAQ "¿Dónde compro pies de gato en Quito?", removal of "Outdoor Store" wording. |
| V2-P4 | SEO / Schema / GEO | Wave 2 / V2-P1 (parallel) | `site/src/lib/seo.ts`, `site/src/components/SeoHead.astro`, `site/src/pages/llms.txt.ts`, `site/public/robots.txt`, `site/tests/p2-p4-components-seo.test.ts` (seo cases — coordinate: GM MUST assign this file to ONE pod or split into `p2-components-v2.test.ts` / `p4-seo-v2.test.ts`) | `site/src/content/**`, `site/src/data/business.ts`, `site/src/components/*` except SeoHead | `gymWithStoreSchema()` (ExerciseGym → department SportingGoodsStore, no Product/Offer), breadcrumb names for new route, llms.txt update. |
| V2-P5 | Page Assembly | Wave 3 / V2-P2, V2-P3, V2-P4 | `site/src/pages/*.astro` (delete `outdoor-store.astro`, add `tienda-escalada-quito.astro`), `site/src/assets/img/**`, `site/tests/p5-pages.test.ts` | `site/src/data/**`, `site/src/content/**`, `site/src/lib/**`, `site/src/components/**` (read-only) | New store route, breadcrumbs on all non-home pages, hero/rock-shape images wired with alt/size/priority, `/espacios` store link. |
| V2-P6 | QA, CI & Release | Wave 4 / V2-P5 green + owner OK | `site/scripts/qa/**`, `site/tests/p6-qa-gates.test.ts`, `site/reports/**`, `.github/workflows/**`, `CHANGELOG.md`, `README.md` | All `site/src/**` (read-only), `docs/sdd/sdd.md` | AC-V2-01..15 gates (axe, Lighthouse CLS, JS budget, banned-word e-commerce regex, schema validator, sitemap count, redirect check), regression of v1 ACs, release notes. |

### Open Questions (owner input required; defaults apply until answered)
1. **"magnesia" vs "magnesio"**: the approved H1 says "magnesia" but the v1 binding glossary mandates "magnesio". Default: "Tienda de escalada en Quito: pies de gato, arneses y magnesio".
2. **GBP NAP**: the exact Google Business Profile name/address/phone has not been verified against `business.ts` (`Av. República N35-231 y Francisco Hernández`). Release of V2-P6 is blocked until confirmed.
3. **Store display name** for `department.name` (e.g., "Tienda de escalada La Colonia") — unknown; v1 used "La Colonia Outdoor Store".
4. **Store hours** — same as gym hours? Unknown (gym hours are themselves `pending`, OD-05).
5. **Brands** — no authorization recorded (`store.brands: unknown`); none rendered.
6. **Real photos** — availability of real hero/store photos under `site/src/assets/img/**` not verified; store photo omitted if none.
7. **Header WhatsApp CTA** — v1 header "Escríbenos" WhatsApp button is replaced by "Contacto" CTA; confirm the footer WhatsApp FAB is sufficient.
8. **Home `@type`** — add `ExerciseGym` to the v1 `localBusinessSchema` type array or keep separate entities (default: add, same `@id`).

---

## 9. Visual Identity Restoration (Addendum, 2026-10-30)

* **Trigger**: Owner feedback — the implemented site "looks much more muted, very grey, and without the heart of climbing" compared with the approved wireframe (`https://test.yurakchalen.com`, source `wireframes/style.css` + `wireframes/*.html`).
* **Authority**: `wireframes/style.css` is the visual contract; brand values come ONLY from `.agents/rules/brand-rules.md` and `site/src/styles/tokens.css` (identical hex values, verified). No new brand values are introduced here.
* **Pod mapping**: §9.2 R-VI-01..05 → V2-P1 (tokens) + V2-P2 (`global.css`, components); R-VI-06..12 → V2-P2 (components) + V2-P5 (pages/images); AC-VI-* → V2-P6.

### 9.1 Diagnosis — Lost Elements (wireframe vs. implemented)
Quantified comparison (section backgrounds counted per `<section>`; implemented values from `site/src/pages/*.astro` scoped styles):

| Page | Wireframe section backgrounds | Implemented section backgrounds |
| :--- | :--- | :--- |
| `/` | hero (yellow copy + yellow photo stage), lema-band (charcoal), bg-yellow, white, mascot-close (yellow) → 4/5 colored | Hero (yellow), page-intro (white), features (white → `--bg-warm` lilac `#C0B6BB` at L139) → 1 colored + 1 grey |
| `/cursos` | white, bg-alt (lilac), bg-yellow | yellow hero, white, lilac |
| `/espacios` | 2 white, bg-dark (charcoal), bg-yellow | yellow hero, white, lilac |
| `/planes` | white, bg-alt, bg-dark | yellow hero, white, lilac |
| `/danza-aerea`, `/muro-movil` | white, bg-yellow | yellow hero, white, lilac |
| `/outdoor-store` | white, bg-dark | yellow hero, white, lilac |
| `/contacto` | 2 white, faq | yellow hero, white, white, lilac |
| **Totals (8 pages)** | yellow 6 bands + hero, charcoal 4 (3 bg-dark + lema-band), lilac 2 | yellow 8 thin heroes only, charcoal **0** body sections, lilac **8** (one per page, as the last body section) |

Result: every implemented page follows the identical template "yellow hero → white → lilac/grey", with zero charcoal bands and the brand's warm-grey lilac used as the dominant secondary surface. This is the "grey" perception.

| # | Lost element | Wireframe source (`wireframes/…`) | Implemented equivalent |
| :--- | :--- | :--- | :--- |
| L1 | Charcoal section bands with yellow headings | `style.css` L353-361 `.bg-dark` (h1-h3 yellow); used in `espacios.html`, `planes.html`, `outdoor-store.html` | None. No page uses `--bg-dark` for a section; charcoal only in footer (`Footer.astro`). |
| L2 | Full yellow content bands | `style.css` L364-372 `.bg-yellow`; 6 pages | Only `Hero.astro` (L425-430, yellow, padding only). |
| L3 | Lilac used sparingly as accent band | `style.css` L374-377 `.bg-alt`; 2 pages only | `--bg-warm` on 8/8 pages (`pages/*.astro` ~L134-141). Over-used. |
| L4 | Split hero with climber photo in rock (blob) frame | `index.html` L38-53; `style.css` L381-450 (`.hero-split`, `.hero-photo`, `.rock-shape`, hero radius L446) | `Hero.astro`: text only, no image. `site/src/assets/img/climber.jpg` exists but is unreferenced. |
| L5 | Blob "rock" shapes | `style.css` L42 `--border-radius-blob`, L495-501 `.rock-shape` | Token and class absent from `tokens.css`/`global.css` (covered by §2/§5 of this SDD). |
| L6 | Slogan band VIVE/RESPIRA/ESCALA/REPITE with color isotipo on charcoal | `index.html` L56-64; `style.css` L452-480 (`.lema-band`, `.lema` uppercase, clamp(2rem,6vw,3.4rem), lilac on charcoal) | Only a small footer column (`Footer.astro` L226-231, 1.75rem, yellow). No home band. |
| L7 | Mascot (ant) closing section on yellow | `index.html` L106-114 (`mascota.svg`, alt "Mascota de La Colonia, una hormiga lista para escalar"); `style.css` L482-493 | None. `site/src/assets/brand/mascota.svg` exists but is unreferenced. |
| L8 | Uppercase headings, Outfit weight 500, line-height 1.05, large scale | `style.css` L63-74 (h1 clamp(2.4rem,7vw,4.6rem), h2 clamp(1.7rem,4vw,2.8rem)) | `global.css` headings: no `text-transform`, line-height 1.2, no global scale; Hero h1 clamp(2rem,4.5vw,3.25rem). |
| L9 | Web fonts loaded (Outfit 500-700, Montserrat 400-700) | `style.css` L1 Google Fonts import | No font loading found in `layouts/`, `SeoHead.astro` or styles; `'Noyh Geometric'`/`'Outfit'` resolve to system fallback → generic look. |
| L10 | Uppercase tracked nav with orange underline on hover/current | `style.css` L311-324 | `Header.astro` L160-176: mixed case, yellow pill for current, no hover state. |
| L11 | Buttons: uppercase, playful shadow, press-in hover (shadow 6px→2px + translate) | `style.css` L124-160 (`.btn`, `.btn-primary` orange/charcoal, `.btn-dark`) | `WhatsAppCta.astro` keeps shadow+hover (OK); `Hero.astro` secondary link has shadow but no hover motion. |
| L12 | Card climb hover | `style.css` L163-174 | `Card.astro` L340-347: static (covered by §5). |
| L13 | Rotated price tag (-3deg) yellow sticker | `style.css` L545-555 `.price-tag` | `PriceTable.astro`: none. |
| L14 | Yellow 10px product frame on lilac stage | `style.css` L503-519 `.product-frame`, `.product-stage` | None (store page uses plain cards). |
| L15 | Blob mobile toggle with playful rotate/scale hover | `style.css` L262-292 | `Header.astro` L123-135: square 4px radius yellow button, no motion. |
| L16 | Section rhythm (generous spacing) | `style.css` L33-37 `--spacing-md 2rem / lg 4rem / xl 6rem`; L346-350 section padding | `tokens.css`: `1.5rem / 2.5rem / 4rem` (~35% tighter). |
| L17 | FAQ hover lift | `style.css` L713-721 | `Faq.astro`: static. |

Retained correctly (no action): hex palette identical; `--shadow-playful`/`--shadow-hover` tokens present and used in 8 components; footer charcoal with orange top border; header logo with isotipo.

### 9.2 Requirements (RFC 2119)
* **MUST**:
  - R-VI-01 Add global section-surface utilities equivalent to wireframe `.bg-dark`, `.bg-yellow`, `.bg-alt` in `site/src/styles/global.css`, using existing tokens only.
  - R-VI-02 Per-page section color sequence MUST match the wireframe table in §9.1 (left column). Lilac (`--bg-warm`) MUST NOT be the default last section on every page; it is allowed only where the wireframe uses `.bg-alt` (`/cursos`, `/planes`). For `/tienda-escalada-quito` use the `outdoor-store.html` sequence (white, bg-dark).
  - R-VI-03 Self-host all web fonts (owner decision 2026-10-30): NO Google Fonts CDN or any third-party font request. Use `@fontsource/*` npm packages (or local `woff2` in `site/src/assets/fonts/`), `font-display: swap`, latin subset only (`latin` unicode-range; `latin-ext` only if a used glyph requires it), preload only the above-the-fold heading weight. Families: (1) **Urbanist** — headings/wordmark/slogan, replaces Noyh Geometric (weights 500, 600, 700 + 500 italic for slogan/emphasis per brand-rules §3); (2) **Montserrat** — body (400, 500, 600, 700); (3) **Outfit** — fallback only, NOT downloaded unless Urbanist fails a QA glyph check. Token: `--font-heading: 'Urbanist', 'Outfit', 'Montserrat', sans-serif;` (`'Noyh Geometric'` removed from the stack). Licence files (`OFL.txt`) MUST ship with self-hosted files or be referenced via the npm package.
  - R-VI-04 Headings: Urbanist, weight 500, `text-transform: uppercase`, line-height 1.05, scale per wireframe L63-74.
  - R-VI-05 Restore spacing tokens to wireframe values (`--spacing-md: 2rem; --spacing-lg: 4rem; --spacing-xl: 6rem`) and section padding (lg mobile / xl ≥768px), verified at 320px with no horizontal scroll.
  - R-VI-06 Home hero = split layout: yellow copy column + yellow photo stage with a hero `.rock-shape` photo slot (hero variant per §5). No real photos exist yet (owner, 2026-10-30): `site/src/assets/img/climber.jpg` is owner-owned (usage rights confirmed by owner, 2026-10-30) and MUST be used in the home hero via Astro `<Image>` (eager, fetchpriority=high).
  - R-VI-07 Home slogan band after the hero: charcoal background, `isotipo-line-light.svg` (decorative, `alt=""`), VIVE / RESPIRA / ESCALA / REPITE uppercase, lilac text, clamp(2rem, 6vw, 3.4rem); isotipo MUST NOT be distorted, rotated or cropped (brand-rules §4).
  - R-VI-08 Home closing section on yellow with `mascota.svg` (alt "Mascota de La Colonia, una hormiga lista para escalar") and a CTA; mascot MUST NOT replace the logo in nav (brand-rules §5).
  - R-VI-09 Nav links uppercase, tracking 0.08em, orange inset underline on hover/`aria-current`; mobile toggle with blob radius and rotate/scale hover (transform only).
  - R-VI-10 Price tag sticker (yellow, 2px charcoal border, `rotate(-3deg)`) for validated prices in `PriceTable.astro`; static rotation is allowed under reduced motion (not an animation).
  - R-VI-11 Store page: hero `.rock-shape` slot as in `wireframes/outdoor-store.html` L60-61, plus a `.product-stage` (lilac) + `.product-frame` (10px yellow border) slot for categories (§9.5); no product images from brands/stock.
  - R-VI-12 Hover motion on buttons, cards, FAQ items per wireframe (transform/box-shadow only, ≤ 0.3s, no loops); 0 motion under `prefers-reduced-motion: reduce`.
  - R-VI-13 WCAG 2.1 AA contrast preserved. Allowed pairs: charcoal on yellow (≈10.1:1), white on charcoal (≈11.7:1), yellow on charcoal (≈10.1:1), lilac on charcoal (≈5.9:1), charcoal on lilac (≈5.9:1), charcoal on white. Charcoal on orange (≈4.0:1) MUST be limited to large/bold text (≥ 18.66px bold or ≥ 24px) and UI components (≥ 3:1). White text on orange and orange text on white or yellow MUST NOT be used for body text.
* **MUST NOT**:
  - Introduce colors, gradients, fonts or shadows not present in `brand-rules.md`/`tokens.css`.
  - Use stock photos, AI-generated imagery or invented climbers; only owner-supplied photos, `mascota.svg`, isotipos, or the §9.5 placeholders.
  - Rotate or animate the isotipo; duplicate the mascot on hover (brand-rules §5/§7).
* **SHOULD**:
  - Alternate light/dark/yellow bands so no two consecutive body sections share the same background.

### 9.3 Acceptance Criteria
* **AC-VI-01 Section palette** — Given the built pages, When counting computed `background-color` of top-level `<main> > section`, Then each page's sequence equals §9.1 wireframe column; site-wide ≥ 4 charcoal sections, lilac sections ≤ 2, and no page has two consecutive sections with identical backgrounds.
* **AC-VI-02 Hero** — `/` hero contains a photo slot inside an element whose computed border-radius is the blob value (≥768px: hero variant) and whose box has a fixed `aspect-ratio`; the slot is either a placeholder per §9.5 or an owner-approved `<img>` with Spanish `alt`, `fetchpriority="high"`, width/height.
* **AC-VI-03 Slogan band** — `/` contains, directly after the hero, a section with charcoal background including the four words VIVE, RESPIRA, ESCALA, REPITE in that order and the light isotipo with `alt=""`.
* **AC-VI-04 Mascot** — `/` contains `mascota.svg` with the specified alt inside a yellow-background section; header contains no mascot.
* **AC-VI-05 Typography** — `document.fonts.check('500 1em Urbanist') === true` and `document.fonts.check('400 1em Montserrat') === true`; `h1`/`h2` computed `font-family` starts with `Urbanist`; `text-transform: uppercase`; no Inter/Roboto; network log shows 0 requests to `fonts.googleapis.com`/`fonts.gstatic.com`; all font files are served from the site origin as `woff2` with `font-display: swap`.
* **AC-VI-06 Motion** — Buttons, `.card`, FAQ items change `transform` on hover/focus-within; with reduced motion emulated, transition durations are ~0 and no `animation-name` other than `none` is active.
* **AC-VI-07 Contrast** — axe `color-contrast` reports 0 violations on all 8 pages; no text with orange background and white foreground exists.
* **AC-VI-08 No invented brand values** — every color in built CSS is one of `#FFF32A, #F37021, #A1490C, #C0B6BB, #353939, #FFFFFF` (plus `transparent`/`currentColor`).
* **AC-VI-09 Layout safety** — at 320px no horizontal scroll; CLS ≤ 0.1 on `/`; Lighthouse performance not lower than the v1 release baseline by > 5 points after font loading.
* **AC-VI-10 Owner visual sign-off** — side-by-side screenshots (desktop 1440px, mobile 375px) of `/` and `/espacios` vs `test.yurakchalen.com` approved by the owner before release.

### 9.4 Resolved Decisions (owner, 2026-10-30)
9. **Font** — RESOLVED: Noyh Geometric (commercial, Fontfabric) is replaced by **Urbanist** (Corey Hu / The Urbanist Project Authors), SIL Open Font License 1.1 — licence: https://github.com/coreyhu/Urbanist/blob/main/OFL.txt ; package: https://fontsource.org/fonts/urbanist (`@fontsource/urbanist`, OFL-1.1, variable 100-900, upright + italic). Rationale: geometric low-contrast sans close to Noyh Geometric Medium; has true italics (brand-rules §3 requires Medium Italic for slogan/emphasis — Outfit has no italic); clean OFL provenance. Rejected: Metropolis (listed as a Noyh look-alike by WhatFontIs, https://www.whatfontis.com/NMY_Noyh-Geometric-Medium.similar) because its original OFL repository was deleted and current forks carry conflicting licences (Unlicense) — provenance risk; Outfit (no italic, kept as fallback). Montserrat (OFL-1.1, `@fontsource/montserrat`) and Outfit (OFL-1.1, `@fontsource/outfit`) are self-hosted too. Owner SHOULD visually approve Urbanist in AC-VI-10.
10. **Photos** — RESOLVED: no real photos exist yet. All photo slots from the wireframe are kept as placeholders, and additional slots are added (§9.5).
11. **Font hosting** — RESOLVED: self-hosted only (R-VI-03); no Google Fonts CDN.

### 9.5 Photo Slot Contract (placeholders until owner photos arrive)
* Every slot MUST reserve space with a fixed `aspect-ratio` (CLS ≤ 0.1), use the wireframe frame (`.rock-shape` or `.product-frame`), and render a `<p class="placeholder">` with descriptive Spanish text as in the wireframe. Placeholders are decorative-informational text, not images: no `<img>`, no `alt` until a real photo exists. Each slot MUST declare its future `alt` in a data contract so the swap is a one-line change.
* Contract (in `site/src/data/photo-slots.ts`, owned by V2-P1; consumed by V2-P5):
```ts
export interface PhotoSlot {
  id: string;                       // e.g. 'home-hero'
  route: RoutePath;
  frame: 'rock-hero' | 'rock' | 'product-frame';
  aspectRatio: '4 / 5' | '4 / 3' | '1 / 1' | '16 / 9';
  placeholder: string;              // visible Spanish text
  alt: string;                      // Spanish alt, used once src exists
  src?: ImageMetadata;              // absent until owner supplies a photo
  priority?: 'high';                // hero slots only
  rotateDeg?: -2 | 1 | 2;           // static tilt as in wireframe; 0 under reduced motion not required (static)
}
```

| Slot id | Route | Frame | Placeholder (es) | Future alt (es) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| home-hero | `/` | rock-hero | Foto de escaladora en el muro | Escaladora en el muro de La Colonia en Quito | wireframe `index.html` L49-50 (`climber.jpg`, rights confirmed by owner 2026-10-30) |
| danza-hero | `/danza-aerea` | rock-hero, rotate 1deg | Foto de danza aérea | Alumna de danza aérea en telas en La Colonia | wireframe `danza-aerea.html` L54-55 |
| espacios-boulder | `/espacios` | rock | Foto boulder | Zona de boulder de La Colonia | wireframe `espacios.html` L75 |
| espacios-entrenamiento | `/espacios` | rock, rotate 2deg | Foto entrenamiento | Zona de entrenamiento físico para escaladores | wireframe `espacios.html` L76 |
| espacios-comunidad | `/espacios` | rock, rotate -2deg | Foto comunidad | Comunidad de escaladores en La Colonia | wireframe `espacios.html` L77 |
| muro-movil-hero | `/muro-movil` | rock-hero (charcoal bg, lilac text) | Foto del muro en un evento | Muro móvil de escalada de La Colonia en un evento | wireframe `muro-movil.html` L48-49 |
| tienda-hero | `/tienda-escalada-quito` | rock-hero | Foto de la tienda | Tienda de escalada dentro del gimnasio La Colonia en Quito | wireframe `outdoor-store.html` L60-61 |
| **cursos-hero (NEW)** | `/cursos` | rock-hero | Foto de clase de escalada con instructor | Instructor guiando una clase de escalada en La Colonia | added: page has no visual; courses are the main conversion page |
| **planes-hero (NEW)** | `/planes` | rock | Foto de escalador en pase libre | Escalador entrenando con pase diario en La Colonia | added: breaks the price-table-only layout |
| **contacto-fachada (NEW)** | `/contacto` | rock | Foto de la fachada y la entrada | Fachada y entrada de La Colonia en Quito | added: helps visitors recognise the entrance (local intent) |
| **tienda-categorias (NEW)** | `/tienda-escalada-quito` | product-frame on product-stage | Foto de pies de gato, arneses y magnesio en la tienda | Pies de gato, arneses y magnesio en la tienda de La Colonia | added: uses wireframe `.product-frame` (style.css L503-519); no brand logos |

* **AC-VI-11 Photo slots** — every slot in the table renders on its route with the declared frame and a non-zero reserved height before image load; while `src` is absent, the placeholder text is visible and no broken `<img>` exists; once `src` is set, the `<img>` carries the declared `alt`. Contrast of placeholder text ≥ 4.5:1 (charcoal on white, lilac on charcoal).
