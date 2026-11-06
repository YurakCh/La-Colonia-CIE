# Pre-Inspection Briefing: Sprint v3 Wave 2 (Package V3-P2 Dual-Hierarchy Hero, Token Hygiene & Interior Harmonization)

* **Document ID**: `docs/qa-core-web-v3-wave1-briefing.md`
* **Target Audience**: Yurak Chalen (Client & Lead Sovereign Architect) via Morphy
* **Target Host**: [test.yurakchalen.com](https://test.yurakchalen.com) (Staging Environment)
* **Date**: 2026-11-05
* **Author**: Domain Architect (`chat-mvuqfuyz`)
* **Mission ID**: `V3-WAVE2-DUAL-HERO-TOKENS-INTERIOR`
* **Status**: Ready for Human Sovereign Visual Review (Gate 3 Sign-Off)

---

## 1. Executive Notice & Sovereign Invariant (OD-16)

> [!CAUTION]
> **INVARIANTE SOBERANA OD-16: DETENCIÓN TOTAL Y BLOQUEO DE PRODUCCIÓN**
> Los despliegues a `lacolonia.yurakchalen.com` están **ESTRICTAMENTE BLOQUEADOS**.
> Toda verificación, auditoría visual y validación se realiza exclusivamente de forma local y en el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)). Cero publicaciones a producción sin aprobación soberana explícita de Yurak Chalen.

---

## 2. Sprint v3 Evolution & Wave 2 Deliverables Summary

| Hito / Entrega | Estado Previo | Implementación Wave 2 | Criterio / Enmienda |
| :--- | :--- | :--- | :--- |
| **Dual-Hierarchy Hero** | Conflicto entre H1 puramente SEO vs H1 lúdico de wireframe. | **H1 Único Dual:** Un solo `<h1>` encapsula el ancla SEO (`.hero-descriptor`: *"Escalada en Quito · Frente a Plaza de las Américas"*) y el titular de marca lúdico (`.hero-headline`: *"Escala,<br>juega,<br>conecta."*). `Hero.astro` contiene estrictamente un solo `<h1` en código fuente. | `AC-W2-01`<br>`P1-DUAL-HERO` |
| **Token Hygiene (R-TD-03)** | 9 alias duplicados (`--bg-energy`, `--bg-dark`, etc.) dispersos en componentes y CSS. | **6 Colores Canónicos:** `:root` en `tokens.css` consolidado únicamente a `--color-yellow`, `--color-orange`, `--color-brown`, `--color-lilac`, `--color-charcoal`, `--color-white`. Cero ocurrencias de los 9 alias en `src/`. | `AC-W2-02`<br>`P2-TOKENS` |
| **CSS Deduplication (R-TD-04)** | Clases de maquetación repetidas en bloques `<style>` de 7 páginas interiores. | **Consolidación en `global.css`:** `.page-content`, `.section-container`, `.cards-grid`, `.photo-slot-hero`, `.photo-placeholder`, `.internal-links`, `.internal-links-list` centralizados en `global.css`. | `AC-W2-03`<br>`R-TD-03` |
| **Armonización de Páginas Interiores** | Páginas interiores sin el contraste vibrante del wireframe. | **Ritmo Visual Completo:** `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito` cuentan con bandas contrastantes `.bg-yellow` y `.bg-dark`, marcos `.rock-shape`, migas de pan `<Breadcrumb />` y acordeón `<Faq />`. | `AC-W2-04`<br>`P3-INTERIOR` |
| **Disciplina de Precios y Petzl** | Riesgo de precios no confirmados y menciones descalificadas de equipo. | **Perímetro de Negocio Blindado:** Préstamo Petzl cualificado a `"en cursos"`; cero precios inventados hardcodeados; `business.ts` 100% preservado; cero palabras prohibidas. | `AC-W2-05`<br>`P3-INTERIOR` |

---

## 3. Telemetría de Verificación y Compilación

- **Astro Diagnostic (`astro check`)**:
  - `0 errors`, `0 warnings`, `15 hints` (diagnóstico limpio en 55 archivos analizados).
- **Astro Static Build (`astro build`)**:
  - `0 errors`.
  - 8 páginas estáticas compiladas en 5.29s:
    * `/index.html`
    * `/cursos/index.html`
    * `/espacios/index.html`
    * `/planes/index.html`
    * `/danza-aerea/index.html`
    * `/muro-movil/index.html`
    * `/tienda-escalada-quito/index.html`
    * `/contacto/index.html`
    * `/llms.txt`
  - Optimización de imágenes: `climber.webp` generado con `loading="eager"` y `fetchpriority="high"`.
- **Vitest Verification Suite (Audited via Real Pod Loop `chat-mvumnvin` -> `chat-mvur9c1f` -> `chat-mvurkekv` -> `chat-mvurk9ro`)**:
  - `tests/p0-scaffold.test.ts`: 6/6 GREEN (incluye verificación de tokens canónicos y purga de 9 alias)
  - `tests/p1-data-contracts.test.ts`: 43/43 GREEN
  - `tests/p2-p4-components-seo.test.ts`: 50/50 GREEN (incluye L689: exactamente un `<h1` en `Hero.astro`)
  - `tests/p3-copy-faq.test.ts`: 34/34 GREEN
  - `tests/p5-pages.test.ts`: 21/21 GREEN (incluye `SPEC-P5-V3-01` Dual-Hierarchy Hero, `SPEC-P5-V3-01-SUB`, deduplicación CSS y armonización interior)
  - `tests/p6-qa-gates.test.ts`: 25/25 GREEN (incluye `SPEC-P6-01` Banned Vocabulary Scanner y `SPEC-P6-V2-17` Reporte AC)
  - **Total**: **179 tests ejecutados y 100% en VERDE** (0 fallos, 0 regresiones).
- **Reporte Maestro AC (`ac-compliance-report.json`)**:
  - **35/35 criterios PASS**.
- **Perímetro de Seguridad & Negocio**:
  - Enlaces de WhatsApp unificados vía `buildWhatsAppLink()` con número único oficial `+593999201024`.
  - Cero vocabulario de e-commerce (no hay carrito, checkout, ni compra online).
  - Cero dialectos foráneos no ecuatorianos.

---

## 4. Próximos Pasos en el Plan Maestro (v3)

1. **Gate 3 (Inspección Humana):** Presentación de este briefing a Yurak Chalen para verificación visual en [test.yurakchalen.com](https://test.yurakchalen.com).
2. **Ola 2 (`V3-P2`):** Armonización de páginas interiores (`/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`) y sincronización de precios de la maqueta en `site/src/data/business.ts`.
3. **Ola 3 (`V3-P3`):** QA honesto en `site/scripts/qa/`, deduplicación total de CSS scoped y verificación Lighthouse.
