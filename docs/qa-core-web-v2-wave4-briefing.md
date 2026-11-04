# Pre-Inspection Briefing para Yurak (Gate 3 — Sprint v2 Wave 4: Release Candidate Final)

**Fecha**: 2026-10-30  
**Dominio**: `core-web`  
**Paquete**: `V2-P6: QA, CI & Release Gates`  
**Objetivo**: Certificación formal de release candidate v2 para revisión y aprobación soberana de Yurak Chalen (Gate 3).  
**Candado Soberano (`OD-16`)**: Despliegue a producción en `lacolonia.yurakchalen.com` **ESTRICTAMENTE BLOQUEADO** hasta recibir autorización explícita y por escrito de Yurak.

---

## 1. Resumen Ejecutivo de Certificación

El Sprint v2 ha completado integralmente sus 4 olas de desarrollo, ensamblaje y aseguramiento de calidad:
- **Wave 1 (V2-P1)**: Contratos de datos, tokens de radio orgánico (`--border-radius-blob`), navegación agrupada y regla de redirección 301.
- **Wave 2 (V2-P2, V2-P3, V2-P4)**: Componentes UI accesibles (disclosure nav, migas de pan, rock-shape frames, card climb motion), contenido editorial de la tienda física sin vocabulario e-commerce, y esquema estructurado `gymWithStoreSchema()`.
- **Wave 3 (V2-P5)**: Ensamblaje estático de las 8 páginas públicas, eliminación definitiva de `/outdoor-store`, migas de pan semánticas en 7 subrutas, ritmo de color wireframe restaurado (4 secciones carbón `.bg-dark`), y 11 slots fotográficos con blindaje CLS <= 0.1.
- **Wave 4 (V2-P6)**: Toolchain automatizado de QA (`5` scripts independientes ESM), matriz de 35 criterios de aceptación verificados al 100%, flujo de CI en GitHub Actions y reporte de cumplimiento auditado.

### Telemetría de Pruebas y Compilación
- **Vitest Suite Total**: **167/167 tests GREEN** (100% éxito en 6 suites):
  - `tests/p0-scaffold.test.ts`: 5/5 GREEN
  - `tests/p1-data-contracts.test.ts`: 43/43 GREEN
  - `tests/p2-p4-components-seo.test.ts`: 50/50 GREEN
  - `tests/p3-copy-faq.test.ts`: 34/34 GREEN
  - `tests/p5-pages.test.ts`: 10/10 GREEN
  - `tests/p6-qa-gates.test.ts`: 25/25 GREEN
- **Diagnóstico Estático (`astro check`)**: **0 errores, 0 advertencias**, 12 hints tipográficos benignos.
- **Compilación Estática (`astro build`)**: **0 errores**, 8 páginas HTML estáticas generadas en `site/dist/` junto con `robots.txt`, `llms.txt`, `sitemap-index.xml` y optimización de imágenes WebP.

---

## 2. Matriz de Cumplimiento de Criterios de Aceptación (35/35 PASS)

Consolidado oficial desde `site/reports/ac-compliance-report.json`:

### 2.1 Criterios Base v1 (20/20 PASS — Regresión Inmutable)
| Criterio | Descripción | Estado | Evidencia |
| :--- | :--- | :--- | :--- |
| `AC-01` | Distribución estática con 8 rutas HTML + robots, llms, sitemap | **PASS** | `dist/` contiene los 8 directorios canónicos y activos de rastreo GEO. |
| `AC-02` | Cero términos de vocabulario prohibido en dist/ y src/ | **PASS** | 0 coincidencias de dialecto argentino, hipérboles o falsas promesas de seguridad. |
| `AC-03` | Español ecuatoriano estricto (`lang="es-EC"`), cero bloques en inglés | **PASS** | Atributo `lang="es-EC"` activo en las 8 plantillas. |
| `AC-04` | Invariantes de diseño móvil y accesibilidad (alt, width, height en imágenes) | **PASS** | Todas las imágenes cuentan con dimensiones fijas y alt descriptivo en español. |
| `AC-05` | Sintaxis válida JSON-LD y trazabilidad de hechos confirmados | **PASS** | Cero errores de parsing JSON; esquemas Schema.org estrictos. |
| `AC-06` | Omisión de `openingHoursSpecification` mientras el horario sea pendiente | **PASS** | Horarios pendientes excluidos de datos estructurados (`OD-05`). |
| `AC-07` | Bloque *"Equipo y seguridad"* ausente de `/espacios` ante hechos unknown | **PASS** | Componente omite limpiamente el bloque al no existir hechos confirmados. |
| `AC-08` | Protocolo de renderizado condicional de seguridad implementado | **PASS** | Validación estricta con `isRenderable()` en todas las colecciones. |
| `AC-09` | Tarifas diarias unknown omitidas de la interfaz y de esquemas Offer | **PASS** | Cero ofertas o precios filtrados sin confirmación del propietario. |
| `AC-10` | Enlaces profundos de WhatsApp oficiales; cero teléfonos antiguos | **PASS** | Solo se emite `+593999201024`; 0 residuos de `98 319 4361` o `98 471 9495`. |
| `AC-11` | NAP oficial canónico verificado en todos los landmarks | **PASS** | `Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas`. |
| `AC-12` | `robots.txt` configurado para rastreadores de IA, Allow: / y Sitemap | **PASS** | GPTBot, ClaudeBot, PerplexityBot, Google-Extended y Bingbot autorizados. |
| `AC-13` | `llms.txt` lista las 8 rutas públicas con cero fugas de horarios o precios | **PASS** | Archivo estático verificado con hechos confirmados únicamente. |
| `AC-14` | Un solo `<h1>` por ruta, meta descripción 120-160 caracteres y canónico presente | **PASS** | SEO on-page verificado en las 8 rutas. |
| `AC-15` | Preguntas FAQ en JSON-LD sincronizadas 1:1 con elementos `<summary>` en HTML | **PASS** | Sincronización exacta de texto y conteo de preguntas. |
| `AC-16` | Matriz de enlaces internos cumplida; cero enlaces rotos o anclas genéricas | **PASS** | 0 enlaces internos rotos (404s); 0 frases *"clic aquí"* o *"ver más"*. |
| `AC-17` | Protección de documentación de marca vía `.gitignore` e índice git limpio | **PASS** | `Brand-docs-do-not-upload-anywhere/` 100% excluido del repositorio. |
| `AC-18` | Landmarks semánticos y enlace de salto funcional a `#contenido` | **PASS** | `skip-link`, `header[role=banner]`, `main#contenido`, `footer[role=contentinfo]`. |
| `AC-19` | Carga mínima de scripts cliente (< 2KB de JS no JSON-LD) | **PASS** | Scripts en dist pesan menos de 1.5 KB minificados; cero frameworks SPA pesados. |
| `AC-20` | Terminología oficial de escalada respetada en todo el dominio | **PASS** | Uso riguroso de `cuerda`, `magnesio`, `boulder`, `autoaseguro`, `pies de gato`. |

### 2.2 Criterios de Aceptación v2 (15/15 PASS — Refinamiento y Ritmo Visual)
| Criterio | Descripción | Estado | Evidencia |
| :--- | :--- | :--- | :--- |
| `AC-V2-01` | Header navigation agrupado: panel disclosure *"Escalar"* con 4 subenlaces + 2 directos + CTA; "Inicio" eliminado | **PASS** | Patrón APG accesible con `aria-expanded`, subenlaces a `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito`, enlaces a Danza/Muro y CTA a `/contacto`. |
| `AC-V2-02` | Footer sitemap lista las 8 rutas canónicas incluyendo la nueva tienda | **PASS** | Las 8 rutas presentes en el footer de todas las páginas compiladas. |
| `AC-V2-03` | Regla 301 `/outdoor-store` a `/tienda-escalada-quito` en `_redirects` y 0 enlaces residuales | **PASS** | Archivo `_redirects` verificado; cero `href="/outdoor-store"` en `dist/`. |
| `AC-V2-04` | Esquema `ExerciseGym` con departamento `SportingGoodsStore` en `/tienda-escalada-quito` (0 Product/Offer) | **PASS** | Estructura Schema.org limpia sin catálogo de comercio electrónico. |
| `AC-V2-05` | Migas de pan: `BreadcrumbList` JSON-LD + `<nav aria-label="Migas de pan">` en las 7 subrutas; ausente en `/` | **PASS** | Landmark visible y marcado semántico en las 7 páginas interiores; estrictamente omitido en la raíz. |
| `AC-V2-06` | Marcos orgánicos de roca (`.rock-shape`, `.rock-hero`, `.product-frame`) renderizados en las 8 páginas | **PASS** | Token `--border-radius-blob` aplicado recreando la estética visual del wireframe. |
| `AC-V2-07` | Elevación kinética en tarjetas (`transform: translateY(-5px) rotate(-1deg)` + sombra) con guardrail accesible | **PASS** | Estilos activos en `Card.astro`; desactivación automática ante `prefers-reduced-motion: reduce`. |
| `AC-V2-08` | Ritmo cromático recuperado (>= 4 secciones carbón `.bg-dark` en el sitio) | **PASS** | 4 secciones carbón distribuidas estratégicamente rompiendo el patrón grisáceo. |
| `AC-V2-09` | 11 slots fotográficos con relación de aspecto fija (CLS <= 0.1); hero climber eager; placeholders visibles | **PASS** | 11 slots de `PHOTO_SLOTS` mapeados con aspect-ratio reservado; imagen hero eager con alt descriptivo. |
| `AC-V2-10` | Enlace contextual en `/espacios` dirigiendo a `/tienda-escalada-quito` | **PASS** | Enlace editorial incorporado invitando a conocer la tienda física del gimnasio. |
| `AC-V2-11` | Botón WhatsApp en `/tienda-escalada-quito` con mensaje prellenado de consulta de stock y talla | **PASS** | Deep link con texto *"consultar stock y talla en la tienda de escalada del gimnasio"*; cero mención de Outdoor Store. |
| `AC-V2-12` | Archivo físico `llms.txt` actualizado con la nueva ruta y cero hechos pendientes | **PASS** | Ruta `/tienda-escalada-quito` indexada; sin datos no confirmados de precios u horarios. |
| `AC-V2-13` | `sitemap-0.xml` incluye `/tienda-escalada-quito` y excluye `/outdoor-store` | **PASS** | Exactamente 8 URLs canónicas indexadas en el sitemap de producción. |
| `AC-V2-14` | Tipografía Urbanist auto-hospedada vía `@fontsource`; cero dependencias de Google Fonts CDN | **PASS** | Fuentes empaquetadas localmente; cero peticiones externas a `fonts.googleapis.com`. |
| `AC-V2-15` | Cero vocabulario de e-commerce (`carrito`, `checkout`, `comprar ahora`, `add to cart`, etc.) en `dist/` | **PASS** | Perímetro de tienda física estrictamente protegido de léxico transaccional online. |

---

## 3. Toolchain Automatizado de Control de Calidad (`site/scripts/qa/`)

El repositorio incorpora 5 scripts ejecutables Node ESM para auditoría continua tanto local como en CI:
1. `node scripts/qa/banned-words.mjs`:
   - Escanea archivos fuente (`src/`) y compilados (`dist/`).
   - Verifica 0 términos de voseo argentino, 0 hipérboles publicitarias, 0 promesas absolutas de seguridad, 0 teléfonos obsoletos y 0 términos de carrito e-commerce en HTML.
2. `node scripts/qa/jsonld-validator.mjs`:
   - Inspecciona sintaxis JSON-LD en las 8 páginas.
   - Valida `ExerciseGym` + `SportingGoodsStore`, `BreadcrumbList`, `FAQPage` y bloquea fugas de horarios pendientes.
3. `node scripts/qa/link-checker.mjs`:
   - Rastrea todos los enlaces `<a href>` internos.
   - Asegura 0 enlaces rotos (404), 0 anclas genéricas, presencia de la regla 301 en `_redirects` y enlace contextual en `/espacios`.
4. `node scripts/qa/axe-audit.mjs`:
   - Audita WCAG 2.1 AA: un único `<h1>`, enlace de salto a `#contenido`, landmarks accesibles, `lang="es-EC"`, atributos de imagen (`alt`, `width`, `height`), presupuesto de JS cliente (< 2048 bytes) y ritmo de color (>= 4 secciones carbón).
5. `node scripts/qa/lighthouse-ci.mjs`:
   - Control de presupuestos Lighthouse: protección CLS <= 0.1 en home y tienda, metaetiquetas SEO (descripción 120-160 caracteres, título único, canónico), validación de `robots.txt` para rastreadores de IA, sitemap y fuentes auto-hospedadas.

---

## 4. Flujo de Integración Continua (CI Quality Gates)

Configurado en `.github/workflows/ci.yml` ejecutando los siguientes pasos secuenciales en cada push y PR a `main`:
1. Checkout (`actions/checkout@v4`).
2. Configuración de Node 20 con caché npm (`actions/setup-node@v4`).
3. Instalación limpia (`npm ci`).
4. Typecheck estricto de TypeScript (`npx tsc --noEmit`).
5. Diagnóstico de Astro (`npx astro check`).
6. Compilación estática de producción (`npm run build`).
7. Ejecución de los 5 QA Gates independientes (`banned-words.mjs`, `jsonld-validator.mjs`, `link-checker.mjs`, `axe-audit.mjs`, `lighthouse-ci.mjs`).
8. Ejecución completa de la suite de pruebas Vitest (`npx vitest run`, 167 tests).

---

## 5. Protocolo de Inspección Humana para Yurak (Paso a Paso)

Para constatar la experiencia visual y funcional en entorno local antes de la aprobación final:

### Paso 1: Levantar el Servidor Local
```bash
cd site
npm run dev
```
Abrir `http://localhost:4321` en el navegador.

### Paso 2: Menú de Navegación Agrupado (Header Disclosure)
- En viewport de escritorio (`1440px`), pulsar el botón **"Escalar ▾"**: constatar que despliega el submenú con *Cursos, Planes, Espacios y Tienda de escalada*.
- Pulsar la tecla `Escape`: el menú se cierra y devuelve el foco al botón.
- Notar que el enlace redundante *"Inicio"* fue removido del header (el logo oficial conduce a la portada).
- En viewport móvil (`390px`), abrir el menú hamburguesa: verificar que las opciones se despliegan limpiamente sin provocar scroll horizontal.

### Paso 3: Ritmo Cromático y Marcos de Roca
- Recorrer la portada (`/`): observar el marco orgánico de roca (`.rock-hero`) que contiene la foto de la escaladora (`climber.webp`), la franja negra lema (`VIVE • RESPIRA • ESCALA • REPITE`), y las transiciones entre amarillo, carbón y fondos suaves.
- Navegar a `/tienda-escalada-quito`: observar la sección oscura de características (`.store-features.bg-dark`), las tarjetas de categorías (Pies de gato, arneses, cuerdas, magnesio) y la ausencia total de carritos o precios de compra en línea.

### Paso 4: Migas de Pan Semánticas
- Navegar a cualquier página interior (por ejemplo, `/planes` o `/espacios`): verificar la presencia visible de la barra de migas de pan (`Inicio / Planes`) justo debajo de la cabecera.
- Volver a la portada (`/`): constatar que la barra de migas de pan no se renderiza en la página principal.

### Paso 5: Elevación Kinética en Tarjetas
- En `/cursos` o `/planes`, colocar el cursor sobre cualquier tarjeta (`.card`): notar la elevación kinética sutil (`translateY(-5px) rotate(-1deg)` con sombra profunda de escalada).

### Paso 6: Redirección y Canales de Conversión
- Intentar ingresar a `http://localhost:4321/outdoor-store`: verificar que la regla de redirección 301 apunta canónicamente a `/tienda-escalada-quito`.
- En `/tienda-escalada-quito`, pulsar el botón principal de WhatsApp: constatar que abre WhatsApp hacia `+593 99 920 1024` con el mensaje preformateado: *"Hola La Colonia, quiero consultar stock y talla en la tienda de escalada del gimnasio."*

---

## 6. Estado de Bloqueo de Producción (`OD-16`)

> [!IMPORTANT]
> De conformidad con la ley de pipeline de Morphy y la directiva soberana `OD-16`:
> **Queda estrictamente prohibido desplegar a producción en `lacolonia.yurakchalen.com` sin la confirmación escrita y explícita de Yurak Chalen tras revisar este informe.**
> Todo el software, contratos de datos, pruebas y distribución estática se encuentran 100% listos, validados y congelados a nivel local.
