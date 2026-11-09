# Pre-Inspection Briefing: Sprint v3 Wave 2.5 (Package V3-P2.5 Visual Polish: FAQ Orange Badge & Pure White Canvas)

* **Document ID**: `docs/qa-core-web-v3-wave1-briefing.md`
* **Target Audience**: Yurak Chalen (Client & Lead Sovereign Architect) via Morphy
* **Target Host**: [test.yurakchalen.com](https://test.yurakchalen.com) (Staging Environment)
* **Date**: 2026-11-06
* **Author**: Domain Architect (`chat-mvuqfuyz`)
* **Mission ID**: `V3-WAVE2.5-VISUAL-POLISH-FAQ-AND-BG-CLEANUP`
* **Status**: Ready for Human Sovereign Visual Review (Gate 3 Sign-Off)

---

## 1. Executive Notice & Sovereign Invariant (OD-16)

> [!CAUTION]
> **INVARIANTE SOBERANA OD-16: DETENCIÓN TOTAL Y BLOQUEO DE PRODUCCIÓN**
> Los despliegues a `lacolonia.yurakchalen.com` están **ESTRICTAMENTE BLOQUEADOS**.
> Toda verificación, auditoría visual y validación se realiza exclusivamente de forma local y en el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)). Cero publicaciones a producción sin aprobación soberana explícita de Yurak Chalen.

---

## 2. Sprint v3 Evolution & Wave 2.5 Visual Polish Summary

| Hito / Entrega | Estado Previo | Implementación Wave 2.5 | Criterio / Enmienda |
| :--- | :--- | :--- | :--- |
| **FAQ Interactive Badge** | Acordeón sin el badge interactivo de wireframe; flechas nativas del navegador. | **Badge Naranja `+`/`−`:** Marcadores nativos ocultos. Pseudo-elemento `::after` con badge de 2rem x 2rem naranja (`--color-orange`), borde oscuro de 2px, tipografía en negrita. En estado abierto conmuta a `\2212` (`−`), fondo amarillo y borde inferior de 3px. Focus accesible en naranja. | `AC-W25-01`<br>`DIR-W2.5-01` |
| **Pure White Canvas** | Fondos completos en `#C0B6BB` (gris cemento) apagaban el contraste en la sección FAQ de Home. | **Lienzo Blanco Puro:** Reemplazado `.bg-alt` por `.bg-white` en `index.astro` (cero `bg-alt` en portada). Co-definido `.bg-white, .bg-alt` a blanco en `global.css` preservando la suite `p2-p4`. | `AC-W25-02`<br>`DIR-W2.5-02` |
| **Purga de Bloques Gris Cemento** | `FactBlock.astro` y listas de enlaces interiores tenían fondo gris `--color-lilac`. | **Purga Total de Fondos Lilas:** `FactBlock` y enlaces interiores usan fondo blanco de tarjeta con sombra lúdica. Cero ocurrencias de `background-color: var(--color-lilac)` en componentes, estilos o páginas. | `AC-W25-03`<br>`DIR-W2.5-02` |
| **Deduplicación CSS Interior Real** | Estilos locales redundantes persistían en las 7 páginas interiores. | **Limpieza de `<style>`:** Eliminadas las reglas duplicadas en `cursos`, `planes`, `espacios`, `tienda-escalada-quito`, `danza-aerea`, `muro-movil` y `contacto`. `global.css` actúa como única fuente de verdad. | `AC-W25-04` |

---

## 3. Telemetría de Verificación y Compilación

- **Astro Diagnostic (`astro check`)**:
  - `0 errors`, `0 warnings`, `15 hints` (diagnóstico limpio en 55 archivos analizados).
- **Astro Static Build (`astro build`)**:
  - `0 errors`.
  - 8 páginas estáticas compiladas en 4.89s:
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
  - `tests/p5-pages.test.ts`: 23/23 GREEN (incluye `SPEC-P5-V3-15` FAQ orange badge y `SPEC-P5-V3-16` pure white canvas / zero lilac background)
  - `tests/p6-qa-gates.test.ts`: 25/25 GREEN (incluye `SPEC-P6-01` Banned Vocabulary Scanner y `SPEC-P6-V2-17` Reporte AC)
  - **Total**: **181 tests ejecutados y 100% en VERDE** (0 fallos, 0 regresiones).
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
