# Pre-Inspection Briefing: Sprint v3 Wave 1.2 (Package V3-P1.2 Canonical SEO Hero for index.astro)

* **Document ID**: `docs/qa-core-web-v3-wave1-briefing.md`
* **Target Audience**: Yurak Chalen (Client & Lead Sovereign Architect) via Morphy
* **Target Host**: [test.yurakchalen.com](https://test.yurakchalen.com) (Staging Environment)
* **Date**: 2026-11-05
* **Author**: Domain Architect (`chat-mvuqfuyz`)
* **Mission ID**: `V3-WAVE1.2-CANONICAL-SEO-H1`
* **Status**: Ready for Human Sovereign Visual Review (Gate 3 Sign-Off)

---

## 1. Executive Notice & Sovereign Invariant (OD-16)

> [!CAUTION]
> **INVARIANTE SOBERANA OD-16: DETENCIÓN TOTAL Y BLOQUEO DE PRODUCCIÓN**
> Los despliegues a `lacolonia.yurakchalen.com` están **ESTRICTAMENTE BLOQUEADOS**.
> Toda verificación, auditoría visual y validación se realiza exclusivamente de forma local y en el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)). Cero publicaciones a producción sin aprobación soberana explícita de Yurak Chalen.

---

## 2. Hotfix Remediation Summary (Critical Failures F1 & F2 Solved)

| Incidencia Crítica | Estado Previo | Corrección Hotfix v3 Wave 1.1 | Criterio / Enmienda |
| :--- | :--- | :--- | :--- |
| **F1: Frankenstein Concatenation** | Se añadía un bloque `<div class="page-content">` después de la mascota con un `FactBlock` sin estilizar, volcado de `<Content />` y enlaces duplicados. | **Jerarquía visual restaurada:** Eliminado el bloque sobrante. La mascota oficial (`.mascot-close.bg-yellow`) es el **cierre absoluto de la página** antes del `Footer`. La sección FAQ se colocó antes de la mascota, estilizada en un contenedor `.home-faq.bg-alt`. | `AC-HF-01`<br>`AC-HF-05`<br>`A7` |
| **F2: Banned Words Purge** | Presencia de expresiones prohibidas por `docs/copy-guide.md`: *"somos la bomba"*, *"parchar"*, *"Comunidad brutal"*, *"finde"*. | **Purga total de vocabulario:**<br>• *"¿Por qué somos la bomba?"* → `¿Por qué La Colonia?`<br>• *"Comunidad brutal"* → `Comunidad de verdad`<br>• *"vienes a parchar"* → `vienes a compartir, hacer panas y entrenar en equipo`<br>• *"Empieza el finde... premio sorpresa"* → `Arranca el fin de semana... reto con premio`<br>• Cierre de mascota: *"Ven a escalar, a parchar y a repetir"* → `Vive, respira, escala, repite. El cupo se aparta por WhatsApp.` | `AC-HF-04`<br>`A3`<br>`A4`<br>`A5` |
| **A1 & A2: Distribución de Hechos y Petzl** | Todos los datos aglomerados o préstamos de equipo sin cualificar. | Subtítulo del Hero lleva lugar y descriptor (`"Escalada en Quito, frente a Plaza de las Américas"` + `"Centro Integral de Escalada"`). Hechos técnicos distribuidos en las tarjetas: 18 m cuerda, autoaseguro, boulder. Préstamo Petzl cualificado estrictamente a cursos (`"equipo Petzl certificado en cursos"`). | `AC-HF-02`<br>`AC-HF-03`<br>`A1`<br>`A2` |
| **A8: Cero Precios No Validados** | Precios hardcodeados sin validación en `business.ts`. | Precios eliminados de la vista previa de portada hasta confirmación formal en `business.ts` (estado D3 sin validar). Cero precios no confirmados en `index.astro`. | `AC-HF-04`<br>`A8` |
| **Wave 1.2: Canonical SEO Hero** | H1 lúdico de wireframe ("Escala, juega, conecta") no optimizado para intención comercial y de búsqueda local. | **Contrato SEO Canónico (R-VR-01):**<br>• Kicker: `Centro Integral de Escalada · La Colonia`<br>• H1: `Escalada en Quito,<br>frente a Plaza de las Américas`<br>• Subtítulo: `Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles.`<br>• Frontmatter `index.md`: Sincronizado con H1 canónico y descripción de 152 caracteres con tildes es-EC correctas. | `AC-W12-01`<br>a<br>`AC-W12-07` |

---

## 3. Telemetría de Verificación y Compilación

- **Astro Diagnostic (`astro check`)**:
  - `0 errors`, `0 warnings`, `15 hints` (diagnóstico limpio en 55 archivos analizados).
- **Astro Static Build (`astro build`)**:
  - `0 errors`.
  - 8 páginas estáticas compiladas en 4.31s:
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
  - `tests/p0-scaffold.test.ts`: 5/5 GREEN
  - `tests/p1-data-contracts.test.ts`: 43/43 GREEN
  - `tests/p2-p4-components-seo.test.ts`: 50/50 GREEN
  - `tests/p3-copy-faq.test.ts`: 34/34 GREEN
  - `tests/p5-pages.test.ts`: 18/18 GREEN (incluye `SPEC-P5-V3-01` Canonical SEO Hero y `SPEC-P5-V3-01-SUB`)
  - `tests/p6-qa-gates.test.ts`: 25/25 GREEN (incluye `SPEC-P6-01` Banned Vocabulary Scanner y `SPEC-P6-V2-17` Reporte AC)
  - **Total**: **175 tests ejecutados y 100% en VERDE** (0 fallos, 0 regresiones).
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
