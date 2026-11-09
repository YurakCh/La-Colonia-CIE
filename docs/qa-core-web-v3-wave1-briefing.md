# Pre-Inspection Briefing: Sprint v3 Wave 2.6 (Package V3-P2.6 Brand Assets, Favicons, Interior Photo Slots & Href Integrity)

* **Document ID**: `docs/qa-core-web-v3-wave1-briefing.md`
* **Target Audience**: Yurak Chalen (Client & Lead Sovereign Architect) via Morphy
* **Target Host**: [test.yurakchalen.com](https://test.yurakchalen.com) (Staging Environment)
* **Date**: 2026-11-09
* **Author**: Domain Architect (`chat-mvuqfuyz`)
* **Mission ID**: `V3-WAVE2.6-ASSETS-IMAGES-ICONS-AND-HREFS-AUDIT`
* **Status**: Ready for Human Sovereign Visual Review (Gate 3 Sign-Off)

---

## 1. Executive Notice & Sovereign Invariant (OD-16)

> [!CAUTION]
> **INVARIANTE SOBERANA OD-16: DETENCIÓN TOTAL Y BLOQUEO DE PRODUCCIÓN**
> Los despliegues a `lacolonia.yurakchalen.com` están **ESTRICTAMENTE BLOQUEADOS**.
> Toda verificación, auditoría visual y validación se realiza exclusivamente de forma local y en el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)). Cero publicaciones a producción sin aprobación soberana explícita de Yurak Chalen.

---

## 2. Sprint v3 Evolution & Wave 2.6 Asset Deliverables Summary

| Hito / Entrega | Estado Previo | Implementación Wave 2.6 | Criterio / Enmienda |
| :--- | :--- | :--- | :--- |
| **Brand Assets en `public/` (Cero 404s)** | `/assets/brand/isotipo-line-light.svg` y `/assets/brand/mascota.svg` existían solo en `src/assets/brand/` y devolvían 404 en estático. | **Despliegue a `public/assets/brand/`:** Los 4 SVGs canónicos copiados a `public/`. Ambos endpoints devuelven HTTP 200 OK. `site/public/og/tienda-escalada-quito.jpg` creado para resolver la metaetiqueta `og:image`. | `AC-W26-01`<br>`DIR-W2.6-01` |
| **Favicons en `<head>`** | Sin favicons en `<head>`, `/favicon.ico` devolvía 404. | **Favicons Canónicos:** `favicon.svg` e icono binario válido `favicon.ico` en `public/`. Enlazados en `<head>` de `BaseLayout.astro` en las 8 rutas. | `AC-W26-02`<br>`DIR-W2.6-02` |
| **Imaginería Visual en Páginas Interiores** | Las 7 páginas interiores mostraban cajas vacías de alambre con texto (`<p class="photo-placeholder">Foto de ...</p>`). | **Fotografía Real Desplegada:** Eliminados todos los `<p class="photo-placeholder">`. Desplegadas etiquetas `<img>` reales con fotografía de escalada y danza aérea, texto `alt` en español descriptivo, `loading="lazy"` y `decoding="async"`. Retirado `aria-hidden="true"`. | `AC-W26-03`<br>`DIR-W2.6-03` |
| **Auditoría Exhaustiva de Enlaces e Imágenes** | Necesidad de verificar integridad total de assets y rutas tras cambios de maquetación. | **0 Enlaces Rotos, 0 Imágenes Rotas:** El 100% de `<img>` resuelven a archivos físicos existentes en disco; el 100% de `og:image` resuelven en `dist/og/`; el 100% de `<a>` resuelven a rutas canónicas, anclas válidas en página o protocolos externos autorizados. Cero `href=""`, `href="#"`, `javascript:` o `/outdoor-store`. | `AC-W26-04`<br>`DIR-W2.6-04` |
| **Gobernanza de Staging: Cero Indexado y Cero Caché (Wave 2.7)** | Mandato soberano de Yurak Chalen: quitar indexación a web y evitar que guarde caché en navegador en `test.yurakchalen.com`. | **Servidor de Staging Dedicado (`staging-server.mjs`):** `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, inyección dinámica de `<meta name="robots">` en HTML, `/robots.txt` con `Disallow: /`, y cabeceras estrictas anti-caché (`Cache-Control: no-store...`, `CDN-Cache-Control: no-store`) sin alterar los archivos estáticos de producción. | `AC-STG-01`<br>`AC-STG-02`<br>`DIR-STG-01`<br>`DIR-STG-02` |

---

## 3. Telemetría de Verificación y Compilación

- **Astro Diagnostic (`astro check`)**:
  - `0 errors`, `0 warnings`, `15 hints` (diagnóstico limpio en 56 archivos analizados).
- **Astro Static Build (`astro build`)**:
  - `0 errors`.
  - 8 páginas estáticas compiladas en 4.48s:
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
  - `tests/p2-p4-components-seo.test.ts`: 50/50 GREEN (incluye L689: exactamente un `<h1` en `Hero.astro` y co-definición `.bg-alt`)
  - `tests/p3-copy-faq.test.ts`: 34/34 GREEN
  - `tests/p5-pages.test.ts`: 27/27 GREEN (incluye `SPEC-P5-V3-17` Brand Assets & Head Icons, `SPEC-P5-V3-18` Exhaustive Href/Img Audit, `SPEC-P5-V3-19` Staging No-Index & Robots Governance, y `SPEC-P5-V3-20` Staging Zero-Cache Headers & Production SEO Preservation)
  - `tests/p6-qa-gates.test.ts`: 25/25 GREEN (incluye `SPEC-P6-01` Banned Vocabulary Scanner y `SPEC-P6-V2-17` Reporte AC)
  - **Total**: **185 tests ejecutados y 100% en VERDE** (0 fallos, 0 regresiones).
- **Reporte Maestro AC (`ac-compliance-report.json`)**:
  - **35/35 criterios PASS**.
- **Perímetro de Seguridad & Negocio**:
  - Enlaces de WhatsApp unificados vía `buildWhatsAppLink()` con número único oficial `+593999201024`.
  - Cero vocabulario de e-commerce (no hay carrito, checkout, ni compra online).
  - Cero dialectos foráneos no ecuatorianos.

---

## 4. Próximos Pasos en el Plan Maestro (v3)

1. **Gate 3 (Inspección Humana):** Presentación de este briefing a Yurak Chalen para verificación visual en [test.yurakchalen.com](https://test.yurakchalen.com).
2. **Ola 3 (`V3-P3`):** QA honesto en `site/scripts/qa/`, deduplicación total de CSS scoped y verificación Lighthouse.
3. **Ola 3 (`V3-P3`):** QA honesto en `site/scripts/qa/`, deduplicación total de CSS scoped y verificación Lighthouse.
