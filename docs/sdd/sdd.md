# SDD — La Colonia CIE Website Rebuild (Astro + Cloudflare Pages)

| Field | Value |
|---|---|
| **Document ID** | `docs/sdd/sdd.md` |
| **Status** | Gate 1 Approved — Ready for GM Pod Slicing |
| **Version / Date** | 1.0 — 2026-10-30 |
| **Owner** | Yurak Chalen (approver) · Orchestrator: Morphy (GM agent) |
| **Target System** | Static multi-page website for *La Colonia — Centro Integral de Escalada* (Quito, Ecuador). Astro (`output: 'static'`) → Cloudflare Pages. Spanish only (`es-EC`). 8 public routes. No backend. |
| **Design System Contract** | `.agents/rules/brand-rules.md` is normative: palette `#FFF32A` / `#F37021` / `#A1490C` / `#C0B6BB` / `#353939` / `#FFFFFF` exposed as CSS custom properties (`--color-*`, `--bg-*`, `--text-*`); headings `Noyh Geometric` (fallback `Outfit`), body `Montserrat`; Vanilla CSS only (no Tailwind/Bootstrap); mascot and isotype usage per brand manual; slogan stacked `VIVE / RESPIRA / ESCALA / REPITE` on dark surfaces. Layout baseline = `wireframes/*.html` (approved). Voice = `docs/copy-guide.md`. SEO/GEO/AEO = `docs/seo-plan.md`. |

**Normative sources (precedence, highest first):** (1) owner decisions recorded in §1.3 of this SDD; (2) `docs/copy-guide.md` (confirmed block 2026-10-30); (3) `.agents/rules/brand-rules.md`; (4) SEO strategy; (5) UX strategy (`lacolonia-2026-10-30-ux.md`); (6) `decisions.md`, `rules/alcance_proyecto.md`, `docs/*.md`; (7) wireframes (layout only — their copy is superseded).

---

## 1. Executive Summary & Scope Boundaries

### 1.1 Summary
Rebuild the approved 8-page wireframe set as a production Astro static site with final Ecuadorian-Spanish copy, a single typed source of business truth (`src/data/business.ts`), per-page meta + FAQ + JSON-LD derived only from validated fields, and GEO crawl assets (`robots.txt`, `llms.txt`, `sitemap.xml`). All conversion paths terminate in a WhatsApp deep link to the official number. Any unknown business fact is modelled as an optional typed field: **absent value ⇒ element not rendered and excluded from schema**.

### 1.2 In-Scope
| # | Item |
|---|---|
| S1 | Astro project scaffold, static output, Cloudflare Pages config (`_headers`, `_redirects`). |
| S2 | 8 routes: `/` (index), `/cursos`, `/espacios`, `/planes`, `/danza-aerea`, `/muro-movil`, `/outdoor-store`, `/contacto`. |
| S3 | Full copy rewrite of all 8 pages per `docs/copy-guide.md` (voice, glossary, banned list). |
| S4 | Unique `<title>` and meta description per page; canonical; Open Graph; `lang="es-EC"`. |
| S5 | Per-page FAQ section (`<details>` pattern, ODR-006) with AEO direct-answer-first copy. |
| S6 | JSON-LD per page (Organization/`SportsActivityLocation`, `WebSite`, `BreadcrumbList`, `FAQPage`, `Service`/`Course`/`Offer` where data validated). |
| S7 | `robots.txt` (allows GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended, ClaudeBot, Googlebot, Bingbot), `llms.txt` (entity facts + key links), `sitemap.xml` (`@astrojs/sitemap`). |
| S8 | Internal linking matrix (§3.4). |
| S9 | Conditional **"Equipo y seguridad"** block on `/espacios` (renders only when `gear.brands[]`, `gear.lastRenewal`, `gear.inspectionFrequency` are ALL present). |
| S10 | Image pipeline (`astro:assets`, AVIF/WebP, explicit dimensions, descriptive Spanish `alt`). |
| S11 | WCAG 2.1 AA compliance; Lighthouse SEO ≥ 95, Accessibility ≥ 95, Performance ≥ 90 (mobile). |
| S12 | CI quality gates: banned-word grep, JSON-LD validation, build, Lighthouse CI. |

### 1.3 Owner Decisions (confirmed 2026-10-30, binding)
| ID | Decision |
|---|---|
| OD-01 | Stack: Astro static output on Cloudflare Pages. |
| OD-02 | Language: Spanish only (`es-EC`). No English block, no i18n routes. |
| OD-03 | Official phone/WhatsApp: `+593 99 920 1024` (E.164 `+593999201024`). |
| OD-04 | Address: `Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas, Quito`. |
| OD-05 | Opening hours: L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00 — **pending client confirmation** (`hours.status = 'pending'`). |
| OD-06 | Glossary: `magnesio` (never `magnesia`), `cuerda` (never `soga`), `pies de gato`; gym HAS `autoaseguro`; day pass includes almost everything incl. the rope wall. |
| OD-07 | Remove non-Ecuadorian slang and absolute safety promises (see §5.2). |
| OD-08 | Tone: energetic, playful, irreverent, community (ant colony). Only confirmed slogan: `VIVE / RESPIRA / ESCALA / REPITE`. |
| OD-09 | Unknown data lives as typed optional fields in `src/data/business.ts`; never invented. |

### 1.4 Out-of-Scope
| # | Item |
|---|---|
| X1 | Any backend, database, CMS, user accounts, server functions, forms posting to a server. |
| X2 | Online payments (Stripe/PayPal); booking widget/Calendly (contact = WhatsApp deep link only). |
| X3 | English or other locales. |
| X4 | `Brand-docs-do-not-upload-anywhere/` — MUST remain in `.gitignore`; never read into build, never committed, never uploaded. |
| X5 | `wireframes copy/` (legacy). |
| X6 | Google Business Profile, directory citations, review program, press outreach, SEM (off-site actions). |
| X7 | Waiver/legal page content (no client-provided legal text). |
| X8 | Domain migration to `lacoloniacie` (future; site MUST read base URL from config so migration is a config change). |
| X9 | Producing new photography; site uses client-supplied assets only. |

---

## 2. UX & Visual Architecture

### 2.1 Navigation & Conversion Flow
```mermaid
flowchart TD
  G[Google / AI assistant / Instagram] --> I[/ index/]
  G --> C[/cursos/]
  G --> P[/planes/]
  G --> CT[/contacto/]
  I --> C
  I --> P
  I --> E[/espacios/]
  I --> CT
  C --> P
  C --> FAQ1{{FAQ cursos}}
  E --> P
  E --> MM[/muro-movil/]
  E --> OS[/outdoor-store/]
  P --> CT
  I --> DA[/danza-aerea/]
  DA --> CT
  MM --> CT
  OS --> CT
  subgraph Conversion
    WA[WhatsApp deep link wa.me/593999201024?text=...]
  end
  I -- CTA principal --> WA
  C -- Inscribir / clase de prueba --> WA
  P -- Reservar pase / promo --> WA
  DA -- Clase de prueba --> WA
  MM -- Cotizar evento --> WA
  OS -- Consultar stock/talla --> WA
  CT -- Escríbenos --> WA
  WA --> H[Human confirms cupo + transfer receipt]
```

### 2.2 Wireframes (derived from approved `wireframes/*.html`)
Common shell on every page: `Header` (logo, nav 8 items collapsing to hamburger < 768 px, WhatsApp CTA), `Footer` (NAP block from `business.ts`, hours with pending flag, Instagram `@lacolonia.cie`, slogan stack, site credit). Sticky mobile WhatsApp FAB.

**index — desktop (≥1024 px)**
```
+--------------------------------------------------------------------------+
| [LOGO LA COLONIA]  Cursos Espacios Planes Danza Muro Store Contacto [WA] |
+--------------------------------------------------------------------------+
| HERO (bg image, charcoal overlay)                                        |
|  H1: Escalada en Quito, frente a Plaza de las Américas                   |
|  Sub (playful, colony)                 [Reserva por WhatsApp] [Ver planes]|
+--------------------------------------------------------------------------+
| FACT BLOCK (2-3 citable sentences: cuerda, boulder, autoaseguro, NAP)    |
+--------------------------------------------------------------------------+
| ¿POR QUÉ LA COLONIA?  [card Comunidad] [card Equipo] [card Muros]        |
+--------------------------------------------------------------------------+
| TU PRIMERA VEZ (renders only if firstVisit offer validated)              |
+--------------------------------------------------------------------------+
| UN VISTAZO A NUESTROS PLANES  [Pase diario*] [Cursos] [Promos*] -> /planes|
+--------------------------------------------------------------------------+
| FAQ (details x N)                                                        |
+--------------------------------------------------------------------------+
| CTA band (yellow): La colonia te espera  [WhatsApp]                      |
| FOOTER: NAP | Horarios (pendiente) | IG | VIVE/RESPIRA/ESCALA/REPITE    |
+--------------------------------------------------------------------------+
  * = optional field; omitted when value missing
```
**index — mobile (≤ 480 px)**
```
+----------------------+
| [LOGO]          [≡]  |
+----------------------+
| HERO img             |
| H1 (2-3 lines)       |
| Sub                  |
| [Reserva WhatsApp]   |
| [Ver planes]         |
+----------------------+
| Fact block           |
| Card Comunidad       |
| Card Equipo          |
| Card Muros           |
| Tu primera vez*      |
| Planes cards stacked |
| FAQ accordion        |
| CTA band             |
| Footer stacked       |
+----------------------+
| (WhatsApp FAB) ●     |
+----------------------+
```
**planes — desktop**
```
+--------------------------------------------------------------------------+
| H1 Pases y promociones en Quito  | intro + how to pay (cupo→transfer→WA) |
+--------------------------------------------------------------------------+
| PROMOS SEMANALES (cards; each renders only with validated detail)       |
| [Lunes 2x1*] [Jueves 2x1*] [Viernes*]                                    |
+--------------------------------------------------------------------------+
| PASES Y MENSUALIDADES (HTML <table>, caption, scope=col)                 |
| Plan | Incluye | Precio | CTA     -- rows with missing price omitted     |
+--------------------------------------------------------------------------+
| FAQ | CTA band                                                           |
+--------------------------------------------------------------------------+
```
**planes — mobile**: table converts to stacked `<dl>` cards per plan (same data, no horizontal scroll); promos as single-column cards.

**espacios — desktop**
```
+--------------------------------------------------------------------------+
| H1 Muro de cuerda, boulder y más                                         |
+--------------------------------------------------------------------------+
| [Muro de cuerda + autoaseguro] | [Zona boulder] | [Zona entrenamiento]   |
+--------------------------------------------------------------------------+
| EQUIPO Y SEGURIDAD  (ONLY if brands + lastRenewal + inspectionFrequency) |
+--------------------------------------------------------------------------+
| GALERÍA (client photos only, lazy)                                       |
| SERVICIOS ESPECIALES -> /muro-movil  /outdoor-store                      |
| FAQ | CTA                                                                |
+--------------------------------------------------------------------------+
```
**cursos — desktop**: H1 + sub → 2 course cards side by side (`Curso Niños y Jóvenes`, `Curso Adultos`; fields: age range, classes/month, price*, includes, outdoor trip rule) → `Vacacional*` card → `¿Tienes dudas? Toma una clase de prueba` band → FAQ → CTA. **Mobile**: cards stacked, CTA inside each card.

**contacto — desktop**: H1 → 2 columns [`Contacto directo`: WhatsApp button, phone, address, "frente a Plaza de las Américas", map embed (lazy, `title` attr)] [`Horarios de atención` table + "pendiente de confirmación" note + feriados → Instagram] → FAQ. **Mobile**: single column, WhatsApp first.

Other pages (`danza-aerea`, `muro-movil`, `outdoor-store`) follow the wireframe pattern: H1 hero → description section → optional data cards (schedule/price/specs/brands — each conditional) → FAQ → CTA.

### 2.3 WCAG 2.1 AA Contract
| Ref | Requirement |
|---|---|
| A-01 | Text contrast ≥ 4.5:1 (≥ 3:1 large text/UI). Charcoal on yellow/white OK; white on orange MUST be verified per size, else use charcoal text; never yellow text on white. |
| A-02 | One `<h1>` per page; heading levels not skipped. |
| A-03 | Landmarks: `header`, `nav[aria-label]`, `main#contenido`, `footer`; skip link "Saltar al contenido". |
| A-04 | All interactive elements keyboard reachable; visible `:focus-visible` outline ≥ 3:1. Hamburger uses `button[aria-expanded][aria-controls]`. |
| A-05 | FAQ uses native `<details>/<summary>`. |
| A-06 | Every content image has descriptive Spanish `alt`; decorative images `alt=""`. |
| A-07 | Tables have `<caption>` and `th[scope]`. |
| A-08 | Target size ≥ 44×44 px for CTAs/FAB. |
| A-09 | `prefers-reduced-motion` disables non-essential animation. |
| A-10 | External/WhatsApp links state destination in accessible name (e.g., "Escríbenos por WhatsApp (abre WhatsApp)"). |
| A-11 | Reflow at 320 px without horizontal scroll; zoom 200 % without loss. |

---

## 3. Data Architecture

### 3.1 Content Sources (static, build-time only)
| Path | Kind | Purpose |
|---|---|---|
| `src/data/business.ts` | Typed TS module | **Single source of truth** for NAP, hours, prices, offers, schedules, specs, gear, social links. Every field carries a validation state. |
| `src/content/pages/*.md` (8) | Astro content collection `pages` | Final copy per page (frontmatter: title, description, h1, sections refs). |
| `src/content/faq/*.yaml` (8) | Collection `faq` | Q/A per page, each item optionally bound to `requires: BusinessFieldPath[]`. |
| `src/content.config.ts` | Zod schemas | Collection validation; build fails on schema error. |
| `src/data/links.ts` | Typed module | Internal linking matrix (§3.4). |
| `public/robots.txt`, `public/llms.txt` | Static | GEO crawl assets (llms.txt generated from `business.ts` at build via endpoint `src/pages/llms.txt.ts` is allowed). |

### 3.2 Field Validation Model
Each fact is a `Fact<T>`: `{ value?: T; status: 'confirmed' | 'pending' | 'unknown'; source?: string }`.
| Status | Render in UI | Include in JSON-LD | Include in llms.txt |
|---|---|---|---|
| `confirmed` (value present) | Yes | Yes | Yes |
| `pending` (value present) | Yes, with visible "pendiente de confirmación" note | **No** | No |
| `unknown` / value absent | **No (element omitted)** | No | No |

Initial state (from owner decisions): `nap.phone`, `nap.address`, `nap.instagram` = confirmed; `hours` = pending; `features.autoBelay`, `features.ropeWall` = confirmed (existence); `ropeWall.heightM` = unknown until client confirms (18 m appears only in reviews); `dayPass.price`, `dayPass.includes` detail, `aerial.*` price/schedule, `mobileWall.*` specs/price, `kids.openAccess`, `promos.*` details, `gear.*`, `annualPlans` = unknown. Course prices sourced from social media (`$90` kids / `$110` adults, vacacional "desde $25") = `pending` until client confirms.

### 3.3 Image Pipeline
| Rule | Spec |
|---|---|
| Source | `src/assets/img/<page>/` client-supplied originals only; stock or AI imagery MUST NOT depict the gym. |
| Processing | `astro:assets` `<Image>`/`<Picture>`: AVIF + WebP + fallback, `widths` [480, 768, 1200, 1600], `sizes` attr mandatory. |
| Performance | Hero: `loading="eager"`, `fetchpriority="high"`, ≤ 200 KB AVIF at 1200w; all others `loading="lazy"`, `decoding="async"`. Explicit width/height (CLS < 0.1). |
| Metadata | Filenames kebab-case Spanish descriptive (`muro-de-cuerda-quito.jpg`); EXIF stripped. |
| OG | `public/og/<page>.jpg` 1200×630. |
| Brand assets | Logo/isotype as optimized SVG in `src/assets/brand/`; nothing copied from `Brand-docs-do-not-upload-anywhere/`. |

### 3.4 Internal Linking Matrix
| From | MUST link to |
|---|---|
| index | cursos, planes, espacios, contacto, danza-aerea |
| cursos | planes, espacios, contacto |
| espacios | planes, muro-movil, outdoor-store, cursos |
| planes | cursos, contacto, espacios |
| danza-aerea | planes, contacto |
| muro-movil | espacios, contacto |
| outdoor-store | espacios, cursos, contacto |
| contacto | planes, cursos |
Anchor text MUST be descriptive Spanish (keyword-bearing, e.g. "clases de escalada para niños"), never "clic aquí".

### 3.5 Page SEO Map (from SEO strategy §1)
| Route | Primary keyword | Schema types |
|---|---|---|
| `/` | escalada quito; gimnasio de escalada quito | `SportsActivityLocation`(+`Organization`), `WebSite`, `FAQPage` |
| `/cursos` | clases de escalada quito; escalada para niños quito | `Course` ×N (+`Offer` if price confirmed), `FAQPage`, `BreadcrumbList` |
| `/espacios` | muro escalada quito; boulder quito | `SportsActivityLocation.amenityFeature`, `FAQPage`, `BreadcrumbList` |
| `/planes` | precio escalada quito; 2x1 escalada quito | `OfferCatalog` (confirmed offers only), `FAQPage`, `BreadcrumbList` |
| `/danza-aerea` | telas aéreas quito; danza aérea quito | `Service` (+`Offer`/`CourseInstance` if confirmed), `FAQPage`, `BreadcrumbList` |
| `/muro-movil` | muro de escalada móvil; team building quito | `Service`, `FAQPage`, `BreadcrumbList` |
| `/outdoor-store` | pies de gato quito; tienda de montaña quito | `Store` (sub-entity), `FAQPage`, `BreadcrumbList` |
| `/contacto` | la colonia escalada horarios/whatsapp; escalada cerca de plaza de las américas | `ContactPoint`, `FAQPage`, `BreadcrumbList` (`openingHoursSpecification` only when hours confirmed) |

---

## 4. API & Interface Contracts

### 4.1 External/Runtime Interfaces
| Interface | Type | Contract |
|---|---|---|
| WhatsApp contact | Deep link | `https://wa.me/593999201024?text=<encodeURIComponent(prefill)>`; prefill per CTA context (Spanish). Built only via `buildWhatsAppLink(ctx)`. |
| Phone | `tel:` link | `tel:+593999201024` |
| Map | iframe embed | Google Maps embed of OD-04 address, `loading="lazy"`, `title="Mapa: La Colonia, frente a Plaza de las Américas"`. |
| Instagram | Outbound link | `https://www.instagram.com/lacolonia.cie/`, `rel="noopener"`. |
| Backend API | — | **None.** No fetch/XHR at runtime. |
| Hosting | Cloudflare Pages | Build `npm run build`, output `dist/`; `_headers` sets security headers + long cache for `/_astro/*`. |
| Crawl | `robots.txt`, `sitemap-index.xml`, `llms.txt` | Served at site root. |

### 4.2 TypeScript Contracts (signatures only)
```ts
// src/data/types.ts
export type FactStatus = 'confirmed' | 'pending' | 'unknown';
export interface Fact<T> { value?: T; status: FactStatus; source?: string }

export type DayCode = 'Mo' | 'Tu' | 'We' | 'Th' | 'Fr' | 'Sa' | 'Su';
export interface OpeningSlot { days: DayCode[]; opens: string /* HH:mm */; closes: string }
export interface Money { amount: number; currency: 'USD'; unit?: 'por persona' | 'por mes' | 'por clase' | 'por evento' }

export interface Nap {
  legalName: Fact<string>;          // "La Colonia Centro Integral de Escalada"
  shortName: Fact<string>;          // "La Colonia CIE"
  streetAddress: Fact<string>;
  landmark: Fact<string>;           // "frente a Plaza de las Américas"
  locality: Fact<'Quito'>;
  country: Fact<'EC'>;
  phoneE164: Fact<string>;
  whatsappE164: Fact<string>;
  geo: Fact<{ lat: number; lng: number }>;
  instagram: Fact<string>;
  sameAs: Fact<string[]>;
}

export interface Course {
  id: 'ninos' | 'adultos' | 'vacacional' | string;
  name: string;
  ageRange: Fact<{ min: number; max?: number }>;
  classesPerMonth: Fact<{ min: number; max: number }>;
  price: Fact<Money>;
  includes: Fact<string[]>;
  openAccess: Fact<boolean>;
  outdoorRule: Fact<string>;
}

export interface Offer { id: string; name: string; description: Fact<string>; price: Fact<Money>; validDays?: Fact<DayCode[]>; conditions: Fact<string> }

export interface AerialDance { disciplines: Fact<('telas' | 'lira')[]>; schedule: Fact<OpeningSlot[]>; price: Fact<Money>; minAge: Fact<number>; trialClass: Fact<boolean> }

export interface MobileWall { heightM: Fact<number>; footprintM: Fact<{ w: number; d: number }>; lanes: Fact<number>; peoplePerHour: Fact<number>; includesInstructors: Fact<boolean>; insurance: Fact<boolean>; invoice: Fact<boolean>; priceFrom: Fact<Money> }

export interface GearSafety { brands: Fact<string[]>; lastRenewal: Fact<string /* ISO date */>; inspectionFrequency: Fact<string> }

export interface Business {
  nap: Nap;
  hours: Fact<OpeningSlot[]>;
  features: { ropeWall: Fact<boolean>; ropeWallHeightM: Fact<number>; boulder: Fact<boolean>; autoBelay: Fact<boolean>; trainingZone: Fact<boolean>; slackline: Fact<boolean>; restaurant: Fact<boolean>; outdoorWall: Fact<boolean> };
  dayPass: { price: Fact<Money>; includes: Fact<string[]> };
  firstVisit: Offer;
  courses: Course[];
  promos: Offer[];
  annualPlans: Offer[];
  aerial: AerialDance;
  mobileWall: MobileWall;
  store: { categories: Fact<string[]>; brands: Fact<string[]>; sizeTrial: Fact<boolean>; shipping: Fact<boolean> };
  gear: GearSafety;
}
export declare const business: Business;
```
```ts
// src/lib/facts.ts
export declare function isRenderable<T>(f: Fact<T>): f is Fact<T> & { value: T };          // value present && status !== 'unknown'
export declare function isSchemaEligible<T>(f: Fact<T>): f is Fact<T> & { value: T };      // value present && status === 'confirmed'
export declare function allRenderable(...f: Fact<unknown>[]): boolean;                     // used by EquipoSeguridad gate

// src/lib/whatsapp.ts
export type WaContext = 'general' | 'pase' | 'curso-ninos' | 'curso-adultos' | 'clase-prueba' | 'promo' | 'danza-aerea' | 'muro-movil' | 'store';
export declare function buildWhatsAppLink(ctx: WaContext, detail?: string): string;

// src/lib/seo.ts
export interface PageMeta { route: string; title: string /* ≤ 60 chars */; description: string /* 120–160 chars */; ogImage: string; noindex?: false }
export interface FaqItem { q: string; a: string /* first sentence = direct answer, 40–60 words total */; requires?: string[] /* dot-paths into business */ }
export declare function resolveFaq(items: FaqItem[], b: Business): FaqItem[];             // drops items whose requires[] not renderable
export type JsonLd = Record<string, unknown> & { '@context': 'https://schema.org'; '@type': string | string[] };
export declare function localBusinessSchema(b: Business, siteUrl: string): JsonLd;
export declare function faqSchema(items: FaqItem[]): JsonLd | null;                       // null when empty
export declare function breadcrumbSchema(route: string, siteUrl: string): JsonLd;
export declare function courseSchemas(b: Business, siteUrl: string): JsonLd[];
export declare function offerCatalogSchema(b: Business): JsonLd | null;
export declare function serviceSchema(kind: 'danza-aerea' | 'muro-movil', b: Business): JsonLd | null;
```
```ts
// Astro component props (src/components/*.astro)
export interface SeoHeadProps { meta: PageMeta; schemas: JsonLd[] }
export interface FaqProps { items: FaqItem[]; headingId: string }
export interface WhatsAppCtaProps { ctx: WaContext; label: string; variant: 'primary' | 'secondary' | 'fab'; detail?: string }
export interface EquipoSeguridadProps { gear: GearSafety }   // renders nothing unless allRenderable(brands,lastRenewal,inspectionFrequency)
export interface NapBlockProps { nap: Nap; hours: Business['hours'] }
export interface PriceTableProps { rows: Offer[]; caption: string }  // rows with non-renderable price omitted
```

---

## 5. Normative Rules (RFC 2119)

### 5.1 Data & Schema
- **R-D1** All business facts MUST be read from `src/data/business.ts`. Hardcoding phone, address, hours, prices, ages or specs in pages/components MUST NOT occur.
- **R-D2** A fact with absent value or `status: 'unknown'` MUST NOT render any element (no heading, no placeholder, no "Consultar", no `[validar]`, no `$—`).
- **R-D3** JSON-LD MUST include only `isSchemaEligible` facts. `pending` hours MUST NOT emit `openingHoursSpecification`. Prices MUST NOT appear in `Offer` unless confirmed.
- **R-D4** Agents MUST NOT invent, estimate, or infer client facts (prices, heights, schedules, brands, dates, ratings, review counts, founding year). `aggregateRating` MUST NOT be emitted.
- **R-D5** The "Equipo y seguridad" block MUST render only when `gear.brands`, `gear.lastRenewal` and `gear.inspectionFrequency` are all renderable; otherwise it MUST be omitted entirely (including from nav anchors, FAQ and llms.txt).
- **R-D6** FAQ items whose `requires[]` are not renderable MUST be dropped; `FAQPage` schema MUST mirror exactly the rendered FAQ.
- **R-D7** `pending` facts MUST carry a visible note "pendiente de confirmación" (hours) when rendered.

### 5.2 Copy, Voice & Glossary
- **R-C1** All visible copy MUST be Ecuadorian Spanish (Quito), `tú` form; `ustedes` for groups. Voseo and `vosotros` MUST NOT appear.
- **R-C2** MUST use `magnesio`, `cuerda`, `pies de gato` (first mention: "pies de gato (zapatos de escalada)"), `muro`, `ruta`, `autoaseguro`, `boulder`, `pase diario`, `clase de prueba`.
- **R-C3** The following MUST NOT appear anywhere in `src/` or `dist/` (case-insensitive): `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `líder indiscutible`, `estándar mundial de oro`, `premium`, `experiencia única`, `inolvidable`, rioplatense list of `docs/copy-guide.md` §3A (`che`, `laburo`, `copado`, `tenés`, `querés`, `podés`, `sumate`, `anotate`, `reservá`).
- **R-C4** Safety copy MUST describe concrete measures (certified gear, instructors, protocols) and MUST NOT promise absolute safety or guarantee outcomes.
- **R-C5** The only slogan MUST be `VIVE / RESPIRA / ESCALA / REPITE`; agents MUST NOT present new taglines as official slogans (microcopy headlines are allowed).
- **R-C6** Max one exclamation phrase per section; no ALL-CAPS body copy except the slogan and descriptor labels.
- **R-C7** "desafiar la gravedad" MAY appear at most once site-wide.
- **R-C8** Each page MUST contain one citable fact block (2–3 sentences, entity name + Quito + landmark + confirmed facts).
- **R-C9** FAQ answers MUST open with a direct answer; numbers only from renderable facts.
- **R-C10** No English content block; English loanwords limited to established climbing terms (`boulder`, `campus board`, `slackline`).
- **R-C11** Ant-colony metaphor SHOULD appear at most once per section.

### 5.3 SEO / GEO / AEO
- **R-S1** Each page MUST have unique `<title>` (≤ 60 chars, contains primary keyword + "Quito" where natural) and meta description (120–160 chars).
- **R-S2** `<html lang="es-EC">`; canonical absolute URL from `SITE_URL` config; Open Graph + Twitter card tags.
- **R-S3** `robots.txt` MUST allow all and explicitly `Allow: /` for GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended, ClaudeBot; MUST reference the sitemap.
- **R-S4** `llms.txt` MUST list entity facts (schema-eligible only) and links to the 8 pages.
- **R-S5** `sitemap` MUST list exactly the 8 canonical routes.
- **R-S6** Internal links MUST follow §3.4.
- **R-S7** Heading H1 SHOULD carry the page primary keyword (§3.5).

### 5.4 Engineering
- **R-E1** Astro `output: 'static'`; zero client JS by default; scripts only for nav toggle (vanilla, < 2 KB).
- **R-E2** Vanilla CSS with brand tokens; Tailwind/Bootstrap/UI kits MUST NOT be added.
- **R-E3** `.gitignore` MUST contain `Brand-docs-do-not-upload-anywhere/`; build MUST NOT import from it or from `wireframes copy/`.
- **R-E4** TypeScript `strict: true`; `astro check` MUST pass with 0 errors.
- **R-E5** Pods MUST NOT write outside their allowed paths (§8).
- **R-E6** Third-party embeds limited to Google Maps iframe; no analytics/tracking scripts without owner approval.
- **R-E7** Fonts SHOULD be self-hosted with `font-display: swap`; Noyh Geometric only if licensed files are provided, else Outfit.

---

## 6. Failure Policy
| Condition | Required behavior |
|---|---|
| Fact missing/unknown | Omit element and schema node silently; log in build report `reports/missing-facts.json` (path, page). Never placeholder. |
| `pending` fact | Render with pending note; exclude from schema/llms.txt. |
| Equipo y seguridad gate incomplete | Block not rendered; no anchor, no empty section. |
| Banned word detected | CI fails (exit ≠ 0); pod MUST fix before merge. |
| JSON-LD invalid / contains non-confirmed fact | CI fails. |
| Zod content schema error | Build fails. |
| Lighthouse below thresholds | CI fails; Pod P7 reports offending audits to Morphy. |
| Missing image asset | Section renders without image (text-only variant); MUST NOT use stock/AI image of the gym. |
| Conflicting source facts | Use precedence in header; if unresolved, mark `unknown` and escalate to Morphy → owner. Never pick a value by guess. |
| Pod path violation | Morphy rejects the deliverable; changes reverted. |
| Client asks content outside scope (booking widget, EN) | Logged as change request; not implemented under this SDD. |

---

## 7. Acceptance Criteria (Given / When / Then)
| ID | Given | When | Then |
|---|---|---|---|
| AC-01 | Repo at release candidate | `npm run build` | Exit 0; `dist/` contains exactly 8 HTML routes + `robots.txt`, `llms.txt`, `sitemap-index.xml`. |
| AC-02 | Built site | `grep -rniE "magnesia\|soga\|parchar\|finde\|somos la bomba\|brutal\|mega bonus\|/pax\|cero riesgos\|completamente seguro\|riesgo cero\|garantizad\|lorem ipsum\|\[validar\]\|auto-belay\|rocódromo\|premium\|tenés\|querés\|sumate" dist/ src/` | 0 matches. |
| AC-03 | Built site | `grep -rn 'lang="es-EC"' dist/**/*.html \| wc -l` | = 8; no English section (`grep -ri 'lang="en"' dist/` = 0). |
| AC-04 | Any page | Lighthouse CI (mobile) | SEO ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, Performance ≥ 90. |
| AC-05 | Each page's JSON-LD | Parsed with a JSON parser and validated (schema.org validator / `schema-dts` types) | Valid JSON, 0 errors; every value traceable to a `confirmed` fact. |
| AC-06 | `hours.status = 'pending'` | Inspect JSON-LD | No `openingHoursSpecification`; UI shows hours + "pendiente de confirmación". |
| AC-07 | `gear` has any field unknown | Build `/espacios` | `grep -c "Equipo y seguridad" dist/espacios/index.html` = 0. |
| AC-08 | `gear` all three fields confirmed | Build `/espacios` | Block renders with brands, ISO date formatted es-EC, frequency. |
| AC-09 | `dayPass.price` unknown | Build `/planes` & `/` | No price cell/text for pase diario; no `Offer` with price for it. |
| AC-10 | Any WhatsApp CTA | Inspect href | Matches `^https://wa\.me/593999201024\?text=`; `grep -rn "98 319 4361\|98 471 9495\|983194361\|984719495" dist/` = 0. |
| AC-11 | Built site | grep address | Footer + contacto contain "Av. República N35-231 y Francisco Hernández" and "Plaza de las Américas". |
| AC-12 | `robots.txt` | Read file | Contains `User-agent:` entries for GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended, ClaudeBot with `Allow: /` and a `Sitemap:` line. |
| AC-13 | `llms.txt` | Read file | Lists 8 page URLs; contains no `pending`/`unknown` fact values. |
| AC-14 | Each page | Parse HTML | Exactly one `<h1>`; unique `<title>` ≤ 60 chars; description 120–160 chars; canonical present. |
| AC-15 | Each page | Count rendered FAQ vs `FAQPage.mainEntity` | Equal counts and identical questions. |
| AC-16 | Link graph | Crawl `dist/` | All §3.4 links present; 0 broken internal links. |
| AC-17 | Repo | `grep -x "Brand-docs-do-not-upload-anywhere/" .gitignore` | Match; `git ls-files \| grep -c Brand-docs` = 0. |
| AC-18 | Keyboard user | Tab through any page | Skip link first; focus always visible; menu operable; axe-core 0 serious/critical violations. |
| AC-19 | Built site | `grep -rn "<script" dist/` | Only JSON-LD scripts + nav toggle module. |
| AC-20 | Copy review | Glossary grep `grep -rnoi "magnesio\|cuerda\|pies de gato\|autoaseguro" dist/` | Terms present where the topic is discussed (espacios, outdoor-store, cursos). |

---

## 8. Dev Pod Topology
| Pod ID | Name | Order / Deps | Allowed paths | Forbidden paths | Deliverable |
|---|---|---|---|---|---|
| P0 | Scaffold & Tokens | 1 / — | `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `public/_headers`, `public/_redirects`, `src/styles/**`, `src/layouts/**` | `Brand-docs-do-not-upload-anywhere/**`, `wireframes copy/**`, `src/data/**`, `src/content/**` | Astro static project, Cloudflare Pages config, brand CSS tokens, base layout with landmarks/skip link; `.gitignore` per R-E3. |
| P1 | Data Contracts | 2 / P0 | `src/data/**`, `src/lib/facts.ts`, `src/lib/whatsapp.ts`, `src/content.config.ts` | `src/pages/**`, `src/components/**`, brand-docs, legacy | `types.ts`, `business.ts` populated ONLY with owner-confirmed/pending facts per §3.2, helpers, Zod schemas; `reports/missing-facts.json` generator. |
| P2 | Component Library | 3 / P0, P1 | `src/components/**`, `src/assets/brand/**` | `src/data/**` (read-only), `src/content/**`, `src/pages/**` | Header/Nav, Footer, NapBlock, WhatsAppCta, Faq, PriceTable, Card, EquipoSeguridad (gated), Hero, FactBlock, Gallery — WCAG §2.3. |
| P3 | Copy & FAQ | 3 / P1 (parallel to P2) | `src/content/pages/**`, `src/content/faq/**` | `src/data/**`, `src/components/**`, `src/pages/**` | Final es-EC copy for 8 pages + FAQs with `requires[]` bindings; meta titles/descriptions; passes AC-02, R-C*. |
| P4 | SEO / Schema / GEO | 3 / P1 (parallel) | `src/lib/seo.ts`, `src/components/SeoHead.astro`, `src/pages/llms.txt.ts`, `public/robots.txt`, `src/data/links.ts` | `src/content/**`, `src/data/business.ts`, other components | JSON-LD builders, SeoHead, robots.txt, llms.txt, sitemap integration, linking matrix. |
| P5 | Page Assembly | 4 / P2, P3, P4 | `src/pages/*.astro`, `src/assets/img/**` | `src/data/**`, `src/content/**`, `src/lib/**`, `src/components/**` (read-only) | 8 routes composed from wireframe layout (§2.2), image pipeline (§3.3), internal links. |
| P6 | QA & CI Gates | 5 / P5 | `.github/workflows/**`, `scripts/qa/**`, `lighthouserc.json`, `reports/**` | All `src/**` (read-only) | Banned-word grep, JSON-LD validator, link checker, axe, Lighthouse CI; report AC-01…AC-20 pass/fail to Morphy. |
| P7 | Release | 6 / P6 green + owner OK | `wrangler.toml` / Pages project settings, `README.md`, `CHANGELOG.md` | `src/**`, brand-docs, legacy | Cloudflare Pages deployment on current subdomain; release notes listing omitted (unknown) facts for client follow-up. |

**Orchestration rules for Morphy:** P2, P3, P4 run in parallel after P1; any pod discovering a missing fact MUST NOT fill it — it reports to Morphy, who batches questions for the owner. Merge order follows the Order column; a pod's deliverable is accepted only when its related ACs pass.
