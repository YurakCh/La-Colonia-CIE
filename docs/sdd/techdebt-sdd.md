# SPECIFICATION DEVELOPMENT DOCUMENT (SDD): Visual Restoration & Tech-Debt Remediation (v3 Master)

* **Document ID**: `docs/sdd/techdebt-sdd.md`
* **Status**: Ready for Implementation (Gate 1 Baseline)
* **Author & Lead Sovereign**: Yurak Chalen (Client & Lead Architect)
* **Meta-Architect & Orchestration**: Morphy
* **Target System**: La Colonia CIE Website — `La-Colonia/site` (Astro Static SSG, Cloudflare Pages)
* **Primary Source Documents**:
  1. `wireframes/**` (Visual Law & Aesthetic Single Source of Truth).
  2. `audits/lacolonia-2026-10-30-techdebt.md` (Forensic Engineering Audit F-01..F-20).
  3. `docs/sdd/sdd.md` (Astro Core Contracts v1.0).
  4. `docs/sdd/ui-refinement-sdd.md` (SDD v2 Route Renaming & Data Models).

---

## 1. Executive Vision & Invariant Principles

### 1.1 The Core Problem
In the initial transition from `wireframes/` to `site/`, the automated engineering pods achieved technical compliance (contracts, tests, schemas), but **severely degraded the visual soul, warmth, energy, and brand identity** of La Colonia:
1. **Robotic Sterilization:** Emotional, punchy wireframe copy (*«Escala, juega, conecta...»*) was replaced with clinical, search-bot headlines (*«Escalada en Quito en La Colonia Centro Integral»*).
2. **Loss of Visual Contrast & Color Rhythms:** Vibrant yellow sections (`bg-yellow`), high-contrast dark cards (`bg-dark`), the mascot section, and the grand mantra band (`lema-band`) were diluted, making the site feel like a dull black-and-white wireframe rather than a finished, vibrant climbing gym site.
3. **Footer Ergonomics & Author Attribution:** The footer stacked sitemap links into an excessively tall single column, and omitted Yurak Chalen's official craft signature.
4. **Engineering Debt:** Audit findings revealed hardcoded fake PASS assertions in QA scripts, unconfirmed claims, unparsed business facts, and duplicated CSS.

### 1.2 The Binding Rule: Visual Law & Zero Regressions
> [!IMPORTANT]
> **The Visual Universe of the Wireframe is Law:**
> Any requirement of SEO, GEO, AEO, accessibility (WCAG AA), or data contracts MUST subordinate and adapt to the visual language of `wireframes/`. Technical improvements must live inside the visual design already created, not destroy it.

> [!TIP]
> **Preserve What Was Done Well:**
> * Keep the clean, modern **Header** with APG disclosure pattern (`Escalar` dropdown, Contacto CTA, accessible mobile navigation).
> * Keep the new route `/tienda-escalada-quito` with `gymWithStoreSchema` (ExerciseGym with department SportingGoodsStore).
> * Keep all data contracts in `business.ts` (`Fact<T>`), single phone perimeter (`+593 99 920 1024`), and JSON-LD schemas.
> * Maintain the 142+ green test baseline without regressions.

---

## 2. Visual & Architectural Requirements

### 2.1 Home Page Visual Restoration & Canonical SEO Integration
* **R-VR-01 (Hero Section - Canonical SEO Priority):**
  * Kicker descriptor (organic sub-badge above H1): **`Centro Integral de Escalada · La Colonia`**
  * Canonical SEO H1 (Topical authority & Local Pack anchor): **`Escalada en Quito,<br>frente a Plaza de las Américas`**
  * Subtitle (Commercial & Technical Keywords): **`Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles.`**
  * Button Group: *«Ver Promos»* (secondary/outline pointing to `/planes`) and *«Empieza a Escalar»* (primary orange button pointing to `/cursos`).
  * Media: Container with `.rock-shape.hero-media` holding `assets/img/climber.jpg` with organic border radius and drop shadow.
* **R-VR-02 (Banda del Lema - Brand Mantra Band):**
  * Dark charcoal section rendering `assets/brand/isotipo-line-light.svg` in prominent dimensions (160x143).
  * Mantra text in large, rhythmic typography: **`Vive · Respira · Escala · Repite`**.
* **R-VR-03 (Bloque Amarillo - «¿Por qué La Colonia?»):**
  * Section with background class `.bg-yellow` (`#FFF32A`) and dark text.
  * Heading: `¿Por qué La Colonia?` centered (banned muletilla purged per `docs/copy-guide.md` §3B).
  * 3 playful personality cards in `.grid-3`:
    1. **Muros para todos:** *«Desde el primerizo tembloroso hasta el escalador experimentado. Muro de cuerda de 18 m, autoaseguro y zona de boulder con rutas armadas constantemente.»*
    2. **Comunidad de verdad:** *«No solo vienes a sudar; vienes a compartir, hacer panas y entrenar en equipo en la colonia.»*
    3. **Equipazo Petzl:** *«Te prestamos equipo Petzl certificado en cursos (arnés, pies de gato y casco) para que empieces con confianza.»*
* **R-VR-04 (Bloque de Planes en Portada):**
  * Headline: `Un vistazo a nuestros planes`.
  * Grid with price cards featuring prominent price tags:
    * **Pase Diario Libre:** `$7.50` (tarjeta clara). Text: *«Ven cuando quieras, quédate el tiempo que quieras. ¡Pura escalada!»*
    * **Viernes de Escalada:** `$5.00` (tarjeta `.card.bg-dark` contrastante). Text: *«Empieza el finde con energía. Incluye reto con premio sorpresa. ¡Aprovéchalo!»*
* **R-VR-05 (Bloque de la Mascota):**
  * Section with yellow background (`.bg-yellow`) featuring `assets/brand/mascota.svg` and the playful quote balloon / text bubble from the wireframe.

---

### 2.2 Global Layout & Footer Restoration
* **R-VR-06 (Header Retention):**
  * Retain the existing clean, accessible `Header.astro` with the APG disclosure menu (*«Escalar»* containing `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`), CTA button `/contacto`, and mobile toggle.
* **R-VR-07 (Footer Ergonomics & 2-Column Sitemap):**
  * Divide the 8-route sitemap into **2 balanced columns** (4 links each) inside the footer nav, reducing excessive vertical height:
    * Columna 1: Inicio (`/`), Espacios (`/espacios`), Planes y Promos (`/planes`), Cursos (`/cursos`).
    * Columna 2: Tienda de Escalada (`/tienda-escalada-quito`), Danza Aérea (`/danza-aerea`), Muro Móvil (`/muro-movil`), Contacto (`/contacto`).
  * Maintain official NAP block, operating hours badge, and WhatsApp CTA.
* **R-VR-08 (Official Author Craft Signature):**
  * Include Yurak Chalen's official craft signature in the bottom copyright bar:
    ```html
    <p class="footer-credit">
      Diseñado por <a href="https://yurakchalen.com" target="_blank" rel="noopener noreferrer">Yurak Chalen</a>
    </p>
    ```

---

### 2.3 Interior Pages Visual Polish & Consistency
* **R-VR-09 (Espacios `/espacios`):**
  * 4 defined zones: *Muro de cuerda*, *Autoaseguro*, *Zona de boulder*, *Zona de entrenamiento*.
  * Photo slots with `.rock-shape` styling and fixed aspect-ratio (`CLS <= 0.1`).
  * Contextual link to `/tienda-escalada-quito` seamlessly embedded in climbing tone.
* **R-VR-10 (Planes y Promos `/planes`):**
  * Wireframe pricing confirmed:
    * Pase Diario Libre: `$7.50`
    * Lunes 2x1 (con parrillada)
    * Jueves 2x1 Chicas
    * Viernes a $5: `$5.00`
    * Paquete Familiar Fin de Semana: `$8.00 / pax`
* **R-VR-11 (Cursos `/cursos`):**
  * Curso Niños y Jóvenes (5 a 15 años): `$90 / mes` (incluye salida a roca y equipo Petzl).
  * Curso Adultos (desde 16 años): `$110 / mes` (incluye salida a roca y equipo Petzl).
* **R-VR-12 (Tienda de Escalada `/tienda-escalada-quito`):**
  * Physical gear showcase (pies de gato, magnesio, arneses, cuerdas, mosquetones Petzl).
  * Visual cards matching `.card` style; zero e-commerce terms (no cart, no shipping, no online checkout).
* **R-VR-13 (Danza Aérea `/danza-aerea` & Muro Móvil `/muro-movil`):**
  * Restored wireframe copy, benefits, and safety credentials with alternating background colors (`.bg-alt`, `.bg-yellow`, `.bg-dark`).

---

## 3. Engineering & Tech-Debt Remediation (from Audit)

### 3.1 Honest Quality Assurance (No Fake PASS)
* **R-TD-01 (Elimination of Literal Status Stubs):**
  * Remove all literal `status: 'PASS'` from `run-ac-gates.ts` (AC-08, AC-09, AC-15, AC-19, AC-20).
  * Implement real automated checks: AC-09 checks actual price rendering, AC-15 checks FAQ count and JSON-LD schema equality, AC-19 checks script tags, AC-20 checks glossary terms.
  * If a check cannot run or requires manual human sign-off, it MUST output `MANUAL` or `SKIP` with an explicit `reason`.
* **R-TD-02 (Accessibility & SEO Validation):**
  * Real WCAG AA checks (axe-core via Playwright or AST inspection).
  * Single H1 per page, valid meta descriptions (120-160 chars), absolute canonical links.
* **R-TD-03 (CSS Deduplication & Design Token Hygiene):**
  * **Elimination of Pseudo-Semantic Token Debt:** Reduce `:root` in `tokens.css` to the single clean brand palette (6 primitive colors: `--color-yellow`, `--color-orange`, `--color-charcoal`, `--color-lilac`, `--color-brown`, `--color-white`).
  * Eliminate all redundant hardcoded aliases (`--bg-energy`, `--bg-earth`, `--bg-dark`, `--text-on-light`, `--text-on-yellow`, `--bg-warm`, `--text-on-dark-muted`) and refactor all components and `global.css` to reference canonical palette tokens directly.
  * Deduplicate repeated `<style>` blocks in `src/pages/*.astro` into shared CSS utility classes in `global.css`.
  * Ensure self-hosted `@fontsource/urbanist` and `@fontsource/montserrat` are active with `font-display: swap`.
### 3.2 Single Source of Truth for Business Facts
* **R-TD-04 (Elimination of Hardcoded Literals):**
  * All prices, phone numbers, and NAP data rendered in pages must read directly from `site/src/data/business.ts`.
  * WhatsApp links must use `waLink()` derived strictly from `business.nap.phone` (`+593 99 920 1024`).

---

## 4. Acceptance Criteria (Verification Matrix)

| ID | Criterion | Target File / Verification |
| :--- | :--- | :--- |
| **AC-VR-01** | Home Hero renders Canonical SEO headline `Escalada en Quito, frente a Plaza de las Américas` + descriptor + subtitle + 2 action buttons + rock-shape photo. | `site/src/pages/index.astro`, `site/tests/p5-pages.test.ts` |
| **AC-VR-02** | Home renders `.lema-band` with `isotipo-line-light.svg` and `Vive · Respira · Escala · Repite`. | `site/src/pages/index.astro` |
| **AC-VR-03** | Home renders `.bg-yellow` section with `¿Por qué La Colonia?` and 3 personality cards (banned words purged). | `site/src/pages/index.astro` |
| **AC-VR-04** | Home renders plan preview without unvalidated hardcoded price tags until confirmed in business.ts. | `site/src/pages/index.astro`
| **AC-VR-05** | Home renders mascot section with `mascota.svg` and yellow background. | `site/src/pages/index.astro` |
| **AC-VR-06** | Header retains APG disclosure `Escalar` with sublinks and Contacto CTA. | `site/src/components/Header.astro` |
| **AC-VR-07** | Footer sitemap is structured in 2 columns (4 and 4 links), reducing vertical height. | `site/src/components/Footer.astro` |
| **AC-VR-08** | Footer renders `Diseñado por Yurak Chalen` with link to `https://yurakchalen.com`. | `site/src/components/Footer.astro` |
| **AC-VR-09** | Alternating section backgrounds (`.bg-dark`, `.bg-yellow`, `.bg-alt`) active across all 8 pages. | `site/src/pages/*.astro` |
| **AC-TD-01** | Zero literal `status: 'PASS'` assignments in `site/scripts/qa/run-ac-gates.ts`. | `site/scripts/qa/run-ac-gates.ts` |
| **AC-TD-02** | All 142+ Vitest tests GREEN and all Astro routes compile with 0 check errors. | `npx vitest run`, `astro check` |

---

## 5. Execution Plan & Pod Topology (For GM)

The General Manager (`chat-mvvv2zyb`) will orchestrate this master SDD across 3 sequential waves:

```mermaid
flowchart TD
    W1["Ola 1 (V3-P1): Restauración Visual y Alma de Marca\n(Hero, Lema, Bg-Yellow, Mascota, Footer 2-Col + Firma)"] --> W2["Ola 2 (V3-P2): Armonización de Páginas Interiores y Datos\n(Precios Maqueta, Cursos, Espacios, Tienda, Copy)"]
    W2 --> W3["Ola 3 (V3-P3): QA Honesto, Deduplicación CSS y Blindaje\n(Scripts QA Reales, Axe WCAG, Tests 100% Verdes)"]
    W3 --> G3["Gate 3: Pre-Inspection Briefing para Yurak\n(Detención Obligatoria — Cero Deploys a Producción)"]
```

* **Wave 1 (V3-P1 — Pod Core Web):**
  * Restaurar `Hero.astro` y `index.astro` con la estructura visual completa de la maqueta.
  * Actualizar `Footer.astro` con sitemap en 2 columnas y firma oficial de Yurak Chalen.
* **Wave 2 (V3-P2 — Pod Core Web & Pod Content):**
  * Alinear precios y copy en páginas interiores (`cursos`, `planes`, `espacios`, `tienda-escalada-quito`).
  * Asegurar que todo dato proviene de `business.ts` con precios validados de la maqueta.
* **Wave 3 (V3-P3 — Pod Core Web & QA):**
  * Limpiar scripts de QA en `site/scripts/qa/` eliminando stubs y asegurando comprobaciones reales.
  * Deduplicar CSS scoped en `global.css`.
  * Ejecutar suite completa de Vitest (142+ tests en verde).
* **Gate 3 (Inspección y Aprobación Soberana):**
  * El GM compila `site/dist/` y actualiza el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)).
  * **INVARIANTE SOBERANA OD-16:** DETENCIÓN TOTAL. Se entrega el briefing a Yurak para su aprobación visual. Cero despliegues a `lacolonia.yurakchalen.com` sin su visto bueno explícito.
