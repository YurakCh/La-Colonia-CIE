# Pre-Inspection Briefing: Sprint v3 Wave 1 (Package V3-P1 Visual Soul & Components)

* **Document ID**: `docs/qa-core-web-v3-wave1-briefing.md`
* **Target Audience**: Yurak Chalen (Client & Lead Sovereign Architect) via Morphy
* **Target Host**: [test.yurakchalen.com](https://test.yurakchalen.com) (Staging Environment)
* **Date**: 2026-11-04
* **Author**: Domain Architect (`chat-mvuqfuyz`)
* **Status**: Ready for Human Sovereign Visual Review (Gate 3 Sign-Off)

---

## 1. Executive Notice & Sovereign Invariant (OD-16)

> [!CAUTION]
> **INVARIANTE SOBERANA OD-16: DETENCIÓN TOTAL Y BLOQUEO DE PRODUCCIÓN**
> Los despliegues a `lacolonia.yurakchalen.com` están **ESTRICTAMENTE BLOQUEADOS**.
> Toda verificación, auditoría visual y validación se realiza exclusivamente de forma local y en el entorno de pruebas ([test.yurakchalen.com](https://test.yurakchalen.com)). Cero publicaciones a producción sin aprobación soberana explícita de Yurak Chalen.

---

## 2. Visual Soul Restoration Matrix (Wireframe Fidelity)

| Componente | Estado Previo (v2) | Restauración Visual v3 (Ola 1) | Criterio / Archivo |
| :--- | :--- | :--- | :--- |
| **Hero Principal (Portada)** | Titular frío de bot SEO: *"Escalada en Quito..."*, foto cuadrada separada. | **Titular oficial de maqueta:** `Escala,<br>juega,<br>conecta.`<br>Insignia semántica integrada: `Centro Integral de Escalada en Quito`<br>2 botones de acción: `Ver Promos` (`/planes`, oscuro) y `Empieza a Escalar` (`/cursos`, naranja primario)<br>Contenedor `.rock-shape.hero-media` orgánico con `climber.jpg` eager. | `AC-VR-01`<br>`Hero.astro`<br>`index.astro` |
| **Banda del Lema** | Texto plano en un solo bloque sin isotipo destacado. | **Banda oscura de alto impacto (`.lema-band`):** Isotipo `isotipo-line-light.svg` en dimensiones prominentes (160x143) y mantra rítmico: `Vive · Respira · Escala · Repite`. | `AC-VR-02`<br>`index.astro` |
| **¿Por qué somos la bomba?** | Sección ausente / sustituida por bloque genérico. | **Bloque vibrante `.bg-yellow`:** Encabezado centrado con 3 tarjetas de personalidad lúdica: *Muros para todos*, *Comunidad brutal* (vienes a parchar y comer parrillada), y *Equipazo Petzl*. | `AC-VR-03`<br>`index.astro` |
| **Vistazo a los Planes** | Sin precios visibles en portada. | **Tarjetas de precios contrastantes:** *Pase Diario Libre* con etiqueta `$7.50`<br>*Viernes de Escalada* con etiqueta `$5.00` en tarjeta oscura `.card.bg-dark`<br>Botones de reserva directa vía WhatsApp. | `AC-VR-04`<br>`index.astro` |
| **Bloque de la Mascota** | Ausente en la implementación previa. | **Cierre con mascota oficial:** `mascota.svg` sobre fondo amarillo (`.mascot-close.bg-yellow`) con llamada a la acción: *"La colonia te espera - Ven a escalar, a parchar y a repetir"* y botón *Reserva tu pase*. | `AC-VR-05`<br>`index.astro` |
| **Header Accesible** | Menú desplegable APG. | **Preservado al 100%:** Patrón APG disclosure en botón `Escalar` con `aria-controls="menu-escalar"`, enlaces a subrutas y botón de contacto. | `AC-VR-06`<br>`Header.astro` |
| **Sitemap del Footer** | 1 sola columna vertical excesivamente alta (8 enlaces apilados). | **2 columnas balanceadas (4 + 4 enlaces):** Columna 1 (*Inicio*, *Espacios*, *Planes*, *Cursos*) y Columna 2 (*Tienda*, *Danza Aérea*, *Muro Móvil*, *Contacto*), optimizando la ergonomía vertical. | `AC-VR-07`<br>`Footer.astro` |
| **Firma de Autoría** | Omitida. | **Firma oficial artesanal:** `Diseñado para ti por Yurak Chalen` con enlace clickable a [https://yurakchalen.com](https://yurakchalen.com). | `AC-VR-08`<br>`Footer.astro` |
| **Ritmo de Fondos** | Fondos planos blancos en la mayoría de páginas. | **Alternancia de fondos activa en las 8 páginas:** Clases `.bg-dark`, `.bg-yellow`, `.bg-alt` aplicadas con utilidades globales en `global.css`. | `AC-VR-09`<br>`global.css` |

---

## 3. Telemetría de Verificación y Compilación

- **Astro Diagnostic (`astro check`)**:
  - `0 errors`, `0 warnings`, `15 hints` (diagnóstico limpio en 55 archivos analizados).
- **Astro Static Build (`astro build`)**:
  - `0 errors`.
  - 8 páginas estáticas compiladas en 4.33s:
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
- **Vitest Verification Suite**:
  - `tests/p0-scaffold.test.ts`: 5/5 GREEN
  - `tests/p1-data-contracts.test.ts`: 43/43 GREEN
  - `tests/p2-p4-components-seo.test.ts`: 50/50 GREEN
  - `tests/p3-copy-faq.test.ts`: 34/34 GREEN
  - `tests/p5-pages.test.ts`: 15/15 GREEN
  - **Total**: **147 tests ejecutados y 100% en VERDE** (0 fallos, 0 regresiones).
- **Perímetro de Seguridad & Negocio**:
  - Enlaces de WhatsApp unificados vía `buildWhatsAppLink()` con número único oficial `+593999201024`.
  - Cero vocabulario prohibido de e-commerce (no hay carrito, checkout, ni compra online).
  - Cero dialectos foráneos no ecuatorianos.

---

## 4. Próximos Pasos en el Plan Maestro (v3)

1. **Gate 3 (Inspección Humana):** Presentación de este briefing a Yurak Chalen para verificación visual en [test.yurakchalen.com](https://test.yurakchalen.com).
2. **Ola 2 (`V3-P2`):** Armonización de páginas interiores (`/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`) y sincronización de precios de la maqueta en `site/src/data/business.ts`.
3. **Ola 3 (`V3-P3`):** QA honesto en `site/scripts/qa/`, deduplicación total de CSS scoped y verificación Lighthouse.
