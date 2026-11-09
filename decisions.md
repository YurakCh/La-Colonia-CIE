# decisions.md: registro operativo de La Colonia CIE

> Lo mantiene el GM (`chat-mvs8g0pm`). Registra decisiones operativas (ODR/OD), el estado de los pods, la propiedad de archivos y los mutex.
> **Cascada normativa vigente (`docs/sdd/techdebt-sdd.md` v3.0 MASTER + `docs/sdd/sdd.md` v1.0 + `docs/sdd/ui-refinement-sdd.md` v2.0):**
> (1) **SDD v3 MASTER: `docs/sdd/techdebt-sdd.md` (Visual Restoration & Tech-Debt Remediation)** → (2) Decisiones de propietario (`OD-01`…`OD-09` en SDD v1 §1.3; `OD-10`…`OD-15` en SDD v2 §1.3/§9) → (2) `docs/sdd/ui-refinement-sdd.md` (SDD v2 refinamientos UI y navegación) → (3) `docs/copy-guide.md` → (4) `.agents/rules/brand-rules.md` → (5) `docs/seo-plan.md` → (6) Estrategia UX → (7) `decisions.md` → (8) `wireframes/*.html` y `wireframes/style.css` (contrato visual de referencia).

## 1. Baseline del proyecto (actualizado 2026-10-30)

| Campo | Valor |
|---|---|
| Proyecto | La Colonia — Centro Integral de Escalada (Quito, EC) |
| Workspace | `C:\Users\yurak\Documents\Proyectos\La-Colonia` |
| Subcarpeta de Producción (`PROD_ROOT`) | `site/` (`C:\Users\yurak\Documents\Proyectos\La-Colonia\site`) |
| Remote | `https://github.com/YurakCh/La-Colonia-CIE.git` (rama `main`, **público**) |
| Último commit | `86aa8ba` `feat(wireframes): agregar componente FAQ extensible y ajustar isotipo de lema` |
| Especificación Maestra | `docs/sdd/techdebt-sdd.md` v3.0 (**Gate 1 Baseline — Ready for GM Pod Slicing**, 2026-10-30) + `docs/sdd/sdd.md` v1.0 |
| Guías normativas | `docs/copy-guide.md` (voz `es-EC`, glosario, lista prohibida) · `docs/seo-plan.md` (SEO/GEO/AEO) · `.agents/rules/brand-rules.md` |
| Stack de producción | Astro (`output: 'static'`, `lang="es-EC"`, 8 rutas) en `site/` + Vanilla CSS (tokens) + JS vanilla mínimo (<2 KB nav toggle) → Cloudflare Worker `la-colonia-cie` (`site/public/_headers`, `site/public/_redirects`; despliegue activo en `lacolonia.yurakchalen.com`, Version ID `6420b329-e9ac-4534-b791-f553b3a724ed`) |
| Código de producción | **P0 a P7 completados (114/114 tests en verde, 20/20 criterios AC-01..AC-20 superados). Sitio oficial desplegado y verificado en producción.** |
| Despliegue en producción | Worker `la-colonia-cie` → `https://lacolonia.yurakchalen.com` (Version ID `6420b329-e9ac-4534-b791-f553b3a724ed`, desplegado 2026-11-09 bajo autorización Gate 3 `IPC 113`, sirve `site/dist/` Sprint v3 Wave 2.6, 183/183 tests GREEN, 8 rutas + activos de marca + favicons + GEO verificados HTTP 200 OK) |

## 2. Estado de gobernanza y Gates

| Gate / Fase | Estado | Notas |
|---|---|---|
| **Gate 1 (Architecture Blueprint)** | ✅ **APROBADO (2026-10-30)** | `docs/sdd/sdd.md` v1.0 firmado por Yurak Chalen (`IPC 011`). |
| **Wave 1 — Pod P0 (`Scaffold & Tokens`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Code Audit APPROVED` r1, 5/5 tests Vitest en verde, `astro check` y `astro build` con 0 errores (`IPC 017`). |
| **Wave 2 — Pod P1 (`Data Contracts`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Gate 2 PASS` r1 + `Code Audit APPROVED` r1, 30/30 tests P1 + 5/5 P0 = **35/35 en verde**, `tsc` y `astro build` 0 errores (`IPC 020`). |
| **Wave 3A — Pods P2 + P4 (`Components + SEO/Schema/GEO`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Gate 2 PASS` r1 + `Code Audit APPROVED` r1 (`IPC 026`), 32/32 tests en verde (67/67 con P0+P1). Certificado soberano firmado (`IPC 028`). |
| **Wave 3B — Pod P3 (`Copy & FAQ`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Gate 2 PASS` + `QA_APPROVED` (`IPC 027`, `IPC 032`), 29/29 tests P3 en verde (96/96 regresión total), `astro check` y `astro build` con 0 errores. 16/16 colecciones validadas. Certificado soberano firmado (`IPC 028`). |
| **Wave 4 — Pod P5 (`Page Assembly`)** | ✅ **COMPLETADO, AUDITADO Y FIRMADO (2026-10-30)** | `Gate 2 PASS` + `Code Audit APPROVED` r2 + `QA_APPROVED` + `Gate 3 APPROVED` por Morphy bajo autoridad soberana delegada (`IPC 031`). 10/10 tests P5 en verde (106/106 regresión total), `astro check` y `astro build` con 0 errores. Las 8 rutas públicas generadas estáticamente en `site/dist/`. |
| **Wave 5 — Pod P6 (`QA & CI Gates`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | 114/114 tests Vitest en verde across all 6 test files, 20/20 criterios de aceptación AC-01..AC-20 superados (`site/reports/ac-compliance-report.json`), `ci.yml` configurado, `Code Audit APPROVED` r1 (`IPC 034`). |
| **Gate 3 / Wave 6 — Pod P7 (`Release`)** | ✅ **DESPLEGADO Y VERIFICADO EN VIVO (2026-10-30)** | `site/dist/` desplegado a Cloudflare (`la-colonia-cie`, Version ID `99ddd9a0-cbb1-409f-a01a-dad3bd1de631`). Las 8 rutas estáticas y activos GEO verificados 200 OK en `https://lacolonia.yurakchalen.com`. |

### Sprint v2: Refinamientos UI, Navegación Agrupada y Tienda de Escalada (`docs/sdd/ui-refinement-sdd.md`)

| Gate / Fase | Estado | Notas |
|---|---|---|
| **Gate 1 (v2 Architecture Blueprint)** | ✅ **APROBADO (2026-10-30)** | `docs/sdd/ui-refinement-sdd.md` aprobado por Yurak Chalen (`IPC 036`). |
| **Sprint v2 — Wave 1: Pod V2-P1 (`Routes, Data & Tokens`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | Renombrado `/outdoor-store` → `/tienda-escalada-quito` en `ROUTE_ENUM`, 301 en `_redirects`, contratos tipados `navigation.ts` y `photo-slots.ts`, tokens `--border-radius-blob`, Urbanist y espaciados, instalación `@fontsource/*`. 48/48 tests en verde (P0: 5/5, P1: 43/43). Code Audit APPROVED r1 (`IPC 040`). |
| **Sprint v2 — Wave 2A: Pod V2-P2 (`UI Components`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Header.astro` (APG disclosure "Escalar" <= 2KB JS), `Footer.astro` (sitemap 8 rutas), `Breadcrumb.astro`, `RockShape.astro`, `Card.astro` climb motion, `Hero.astro` split photo, `.bg-dark`/`.bg-yellow`/`.bg-alt`. 50/50 tests P2+P4 en verde. Code Audit APPROVED r1 (`IPC 043`). |
| **Sprint v2 — Wave 2B: Pod V2-P3 (`Copy & FAQ`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `Gate 2 PASS` + `Code Audit APPROVED` + `QA_APPROVED` (`docs/qa-content-faq-briefing.md`), 34/34 tests P3 en verde (**132/132 regresión combinada P0–P3**). `tienda-escalada-quito.md` y `tienda-escalada-quito.yaml` creados, FAQ cross-domain en `espacios.yaml`, erradicación 100% de "Outdoor Store". |
| **Sprint v2 — Wave 2C: Pod V2-P4 (`SEO / Schema / GEO`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | `gymWithStoreSchema()` (`ExerciseGym` con department `SportingGoodsStore`), breadcrumbs por ruta, actualización de `llms.txt`. Integrado y auditado con V2-P2. |
| **Sprint v2 — Wave 3: Pod V2-P5 (`Page Assembly`)** | ✅ **COMPLETADO Y AUDITADO (2026-10-30)** | Reemplazo de ruta `/tienda-escalada-quito.astro`, slots de fotos en 8 páginas, secuencia de color por secciones según wireframe, enlaces contextuales. 10/10 tests P5 en verde (**142/142 tests base GREEN**). Code Audit APPROVED r1 (`IPC 055`). |
| **Sprint v2 — Wave 4: Pod V2-P6 (`QA, CI & Release`)** | 🔄 **EN EJECUCIÓN (`Pod Core Web`: `chat-mvuqfuyz`)** | AC-V2-01..15, regresión total v1 (AC-01..AC-20), Lighthouse CLS, JS budget, scanners en `site/scripts/qa/**`, suite `site/tests/p6-qa-gates.test.ts`. **PARADA MANDATORIA EN GATE 3:** Despliegue hacia `lacolonia.yurakchalen.com` 100% bloqueado (`OD-16`). Toda verificación se realiza en local y `test.yurakchalen.com`, entregando el briefing de inspección a Yurak Chalen para su aprobación explícita. |

## 3. Decisiones vinculantes del propietario (`OD-01`…`OD-09`, `docs/sdd/sdd.md` §1.3)

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| OD-01 | 2026-10-30 | **Stack y Hosting:** Astro `output: 'static'` en `site/` para Cloudflare (`site/dist/`, `site/public/_headers`, `site/public/_redirects`). | ✅ Vinculante (resuelve ODR-001) |
| OD-02 | 2026-10-30 | **Idioma:** Español ecuatoriano únicamente (`lang="es-EC"`, forma `tú` / `ustedes`). Cero bloques en inglés, cero rutas i18n, cero voseo (`tenés`, `querés`, `sumate`). | ✅ Vinculante |
| OD-03 | 2026-10-30 | **Teléfono / WhatsApp oficial:** `+593 99 920 1024` (E.164 `+593999201024`). Prohibido usar `98 319 4361` o `98 471 9495` (`AC-10`). | ✅ Vinculante (resuelve D1) |
| OD-04 | 2026-10-30 | **Dirección oficial:** `Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas, Quito`. | ✅ Vinculante (resuelve D2) |
| OD-05 | 2026-10-30 | **Horarios:** L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00 con estado `hours.status = 'pending'`. Se renderizan en UI con nota visible *"pendiente de confirmación"*; se excluyen de JSON-LD (`openingHoursSpecification`) y de `llms.txt` (`AC-06`). | ✅ Vinculante (resuelve D4) |
| OD-06 | 2026-10-30 | **Glosario técnico:** `magnesio` (nunca `magnesia`), `cuerda` (nunca `soga`), `pies de gato` (1ª mención: *"pies de gato (zapatos de escalada)"*), `muro`, `ruta`, `autoaseguro`, `boulder`, `pase diario`, `clase de prueba`. El gimnasio SÍ tiene `autoaseguro` y muro de cuerda. | ✅ Vinculante |
| OD-07 | 2026-10-30 | **Palabras y promesas prohibidas (`R-C3` / `AC-02`):** Prohibido en `site/src/` y `site/dist/`: `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `líder indiscutible`, `estándar mundial de oro`, `premium`, `experiencia única`, `inolvidable`, y voseo rioplatense. | ✅ Vinculante |
| OD-08 | 2026-10-30 | **Tono y lema:** Enérgico, lúdico, irreverente, comunitario (colonia de hormigas). Único lema oficial: `VIVE / RESPIRA / ESCALA / REPITE`. | ✅ Vinculante |
| OD-09 | 2026-10-30 | **Modelo de validación de datos (`Fact<T>`):** Todo dato vive en `site/src/data/business.ts` con `status: 'confirmed' | 'pending' | 'unknown'`. Si es `unknown` o ausente, **no se renderiza el elemento ni el nodo JSON-LD** (`R-D1`…`R-D7`). Conversión 100% vía deep link de WhatsApp (`buildWhatsAppLink`). | ✅ Vinculante (resuelve ODR-002, D3, D5–D7) |
| OD-10 | 2026-10-30 | **Renombrado de ruta de tienda física (`/tienda-escalada-quito`):** Reemplazar `/outdoor-store` por `/tienda-escalada-quito` en todas las colecciones, rutas, schema y links. Redirección permanente 301 en `_redirects` (`/outdoor-store /tienda-escalada-quito 301`). Erradicación total de "Outdoor Store" y términos de e-commerce (carrito, precios online, envíos). | ✅ Vinculante (SDD v2 §1.3/§3) |
| OD-11 | 2026-10-30 | **Navegación agrupada:** Menú de cabecera con botón de apertura accesible (APG Disclosure) *"Escalar"* (`Cursos`, `Planes`, `Espacios`, `Tienda de escalada`) + enlaces directos `Danza Aérea`, `Muro Móvil` y botón CTA `Contacto`. Footer con mapa del sitio de las 8 rutas. Fallback no-JS completamente visible. JS < 2 KB. | ✅ Vinculante (SDD v2 §2.2/§4) |
| OD-12 | 2026-10-30 | **Restauración de identidad visual y superficies:** Secuencia de secciones por página alternando `.bg-dark` (charcoal con encabezados amarillos), `.bg-yellow`, y uso contenido de `.bg-alt` (lilac). Prohibido el mono-patrón grisáceo en las 8 páginas. | ✅ Vinculante (SDD v2 §9.1/§9.2) |
| OD-13 | 2026-10-30 | **Formas orgánicas (rock shape) y micro-interacciones:** Tokens `--border-radius-blob: 40% 60% 70% 30% / 40% 50% 60% 50%` y variante hero `46% 54% 42% 58% / 48% 40% 60% 52%`. Animación climb hover en `.card` (`translateY(-5px) rotate(-1deg)`). Respeto estricto de `prefers-reduced-motion` (0 motion). | ✅ Vinculante (SDD v2 §5/§9) |
| OD-14 | 2026-10-30 | **Contrato de slots de fotos (`photo-slots.ts`):** 11 slots reservados con `aspect-ratio` fijo (CLS <= 0.1). `climber.jpg` utilizado en hero de inicio con `<Image>` eager; demás slots renderizan placeholders semánticos con texto descriptivo en español hasta recibir fotos del propietario. | ✅ Vinculante (SDD v2 §9.5) |
| OD-15 | 2026-10-30 | **Tipografía auto-alojada sin CDN:** Sustituir Noyh Geometric por `@fontsource/urbanist` (500, 600, 700 + 500 italic) para títulos, wordmark y lema; `@fontsource/montserrat` (400, 500, 600, 700) para cuerpo; `@fontsource/outfit` como fallback. Cero peticiones externas a Google Fonts CDN. | ✅ Vinculante (SDD v2 §9.2 R-VI-03) |
| OD-16 | 2026-10-30 | **Bloqueo Soberano de Despliegue a Producción (`lacolonia.yurakchalen.com`):** Prohibido estrictamente ejecutar cualquier despliegue hacia `https://lacolonia.yurakchalen.com` sin la aprobación explícita de Yurak Chalen en el chat. Todo avance de Sprint v2 debe validarse localmente y en el entorno de pruebas (`https://test.yurakchalen.com` o preview de staging). Parada mandatoria dura en Gate 3 con presentación de Pre-Inspection Briefing para inspección humana antes de release. | ✅ Vinculante (`IPC 040`) |

## 4. Registro de ODR (Decisiones Operativas del GM)

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| ODR-000 | 2026-10-28 | Los guardrails del skill global `morphy-pipeline-system` sobre tokens "Utilitarian Craft", D1, migraciones SQL, WebP magic bytes y R2 **no aplican** a La Colonia. Mandan `docs/sdd/sdd.md`, `docs/copy-guide.md` y `.agents/rules/brand-rules.md`. | ✅ Vigente |
| ODR-001 | 2026-10-30 | Target de despliegue: salida estática `site/dist/` con `site/public/_headers` y `site/public/_redirects` (`OD-01`). Al cerrar Gate 3 reemplazará el despliegue activo en `lacolonia.yurakchalen.com` (`IPC 014`). | ✅ Resuelto por `OD-01` / `IPC 014` |
| ODR-002 | 2026-10-30 | Flujo de conversión: **100% vía deep link de WhatsApp** (`buildWhatsAppLink(ctx)`) al `+593999201024`. Sin widgets de terceros ni backend (`docs/sdd/sdd.md` §1.4 X1/X2, §2.1). | ✅ Resuelto por `OD-09` / SDD §1.4 |
| ODR-003 | 2026-10-30 | Sitemap oficial de 8 rutas (`S2`): `/`, `/cursos`, `/espacios`, `/planes`, `/danza-aerea`, `/muro-movil`, `/outdoor-store`, `/contacto`. Waiver se excluye (`X7`) y FAQ se integra por página (`S5`). | ✅ Resuelto por SDD §1.2 S2/S5 |
| ODR-004 | 2026-10-30 | Tipografía (`R-E7`): self-hosted con `font-display: swap`; `Noyh Geometric` solo si se proveen archivos licenciados, caso contrario `Outfit` + `Montserrat`. | ✅ Resuelto por SDD `R-E7` |
| ODR-005 | 2026-10-30 | `wireframes copy/` queda fuera de alcance (`X5`) y **prohibido** importarlo en el build (`R-E3`). | ✅ Vigente |
| ODR-006 | 2026-10-28 | **WF-FAQ-001:** acordeón FAQ semántico `<details>/<summary>` en `wireframes/contacto.html`. Adoptado como patrón oficial para las 8 páginas en SDD `S5` / `A-05`. | ✅ Gate 3 firmado y desplegado (`86aa8ba`) |
| ODR-007 | 2026-10-30 | **Estrategia de Orquestación de Pods (SDD §8):** En Wave 3, `Pod Core Web` ejecuta `P2 (Component Library) + P4 (SEO/Schema/GEO)` de forma atómica (eliminando dependencias cruzadas entre `Faq.astro` y `src/lib/seo.ts`), mientras el nuevo `Pod Content & FAQ` ejecuta `P3 (Copy & FAQ)` en paralelo con 0% de colisión de archivos. | ✅ Vigente |
| ODR-008 | 2026-10-30 | **Subcarpeta de Producción Confirmada (`PROD_ROOT = site/`, `IPC 013` / `IPC 014`):** `wireframes/` permanece 100% congelado e inmutable. Todo el código Astro de producción, configuración, tests y reportes viven dentro de `site/`. | ✅ Confirmado por Yurak (`IPC 014`) |
| ADR-P3-01 | 2026-10-30 | **Parser determinista de frontmatter y YAML en tests de Node:** Vitest valida `site/src/content/pages/*.md` y `site/src/content/faq/*.yaml` contra `pageFrontmatterSchema` y `faqCollectionSchema` de forma directa sin dependencias adicionales en `package.json`. | ✅ Vigente |
| ADR-P3-02 | 2026-10-30 | **Diseño dual de `requires[]` en FAQ:** Cada archivo FAQ define `>= 3` ítems incondicionalmente renderizables y `>= 1` ítem condicional vinculado a un hecho `unknown` en `site/src/data/business.ts` para ejercitar el filtrado de `resolveFaq()`. | ✅ Vigente |
| ADR-P5-01 | 2026-10-30 | **Arquitectura de páginas desacoplada vía Content Collections:** Las rutas estáticas en `site/src/pages/*.astro` consumen frontmatter tipado y markdown de `src/content/pages/*.md` y FAQ de `src/content/faq/*.yaml` vía `getEntry()`. | ✅ Vigente |
| ADR-P5-02 | 2026-10-30 | **Bloque de navegación interna estructurada (`INTERNAL_LINKS`):** Navegación semántica `<nav class="internal-links" aria-label="Enlaces relacionados">` alimentada por diccionario tipado en `src/data/links.ts` (0 links huérfanos). | ✅ Vigente |
| ADR-P5-03 | 2026-10-30 | **Testing adversarial de dos niveles (Fuente + AST en build) en Vitest:** `p5-pages.test.ts` valida código fuente y compila `astro build` para certificar en `site/dist/` el single-H1, meta descriptions, JSON-LD, NAP y cero palabras prohibidas. | ✅ Vigente |
| ODR-009 | 2026-10-30 | **Resolución de preguntas abiertas de SDD v2 (§8):** (1) Término técnico ratificado: "magnesio" (nunca "magnesia", OD-06). (2) GBP NAP oficial ratificado: `Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas, Quito` + `+593 99 920 1024`. (3) Nombre de tienda para schema: "Tienda de escalada La Colonia". (4) Horarios de tienda: heredan estado `pending` del gimnasio. (5) Marcas de tienda: `unknown` (0 marcas renderizadas). (6) CTA de cabecera: botón "Contacto" (conversión WhatsApp móvil cubierta por FAB en footer). (7) Home schema: añadir `ExerciseGym` al array de tipos con mismo `@id`. | ✅ Vinculante (SDD v2 §8) |

## 5. Estado inicial de hechos de negocio (`site/src/data/business.ts` según SDD §3.2)

- **`confirmed` (se renderiza en UI + JSON-LD + `llms.txt`):** `nap.legalName`, `nap.shortName`, `nap.streetAddress` (`Av. República N35-231 y Francisco Hernández`), `nap.landmark` (`frente a Plaza de las Américas`), `nap.locality` (`Quito`), `nap.country` (`EC`), `nap.phoneE164` (`+593999201024`), `nap.whatsappE164` (`+593999201024`), `nap.instagram` (`https://www.instagram.com/lacolonia.cie/`), `features.autoBelay` (`true`), `features.ropeWall` (`true`), `features.boulder` (`true`), `features.trainingZone` (`true`).
- **`pending` (se renderiza en UI con nota *"pendiente de confirmación"*; EXCLUIDO de JSON-LD y `llms.txt`):** `hours` (L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00), precios de cursos de RRSS (`$90` niños 5–15 / `$110` adultos 16+ / vacacional desde `$25`).
- **`unknown` (NO se renderiza en UI ni JSON-LD ni `llms.txt`; se registra en `site/reports/missing-facts.json` — 46 rutas `unknown`, 4 `pending`):** `features.ropeWallHeightM`, `dayPass.price`, `dayPass.includes` (detalle exacto), `firstVisit`, `aerial.*` (precio/horario), `mobileWall.*` (specs/precio), `kids.openAccess`, `promos.*` (detalles/precios), `gear.brands`, `gear.lastRenewal`, `gear.inspectionFrequency` (bloque *Equipo y seguridad* oculto por `R-D5` / `AC-07`), `annualPlans`.

## 6. Pods en el Canvas y Routing

| Rol / Pod | chatId | Estado |
|---|---|---|
| Morphy (meta-orquestador) | `main` | Activo |
| GM La Colonia | `chat-mvuq67p7` (`chat-mvs8g0pm`) | Activo |
| **Core Web — Domain Architect (`dev`)** | `chat-mvuqfuyz` | 🔄 Activo (Sprint v2 Wave 4: V2-P6 QA, CI & Release Gates) |
| **Core Web — Test-Writer (`dev`)** | `chat-mvumnvin` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Test-Auditor (`dev`)** | `chat-mvur9c1f` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Executor (`dev`)** | `chat-mvurkekv` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Code-Auditor (`dev`)** | `chat-mvurk9ro` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Content & FAQ — Domain Architect (`dev`)** | `chat-mvviwq49` (reemplaza `chat-mvuocyrt` tras reinicio) | 🔄 Activo (Sprint v2 Wave 2: V2-P3 Copy & FAQ Migration) |
| **Content & FAQ — Test-Writer (`dev`)** | `chat-mvuocz19` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Test-Auditor (`dev`)** | `chat-mvuocz99` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Executor (`dev`)** | `chat-mvuod0bb` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Code-Auditor (`dev`)** | `chat-mvuod0is` | Activo (supervisado por `chat-mvuocyrt`) |
| **E2E QA Companion (singleton)** | `chat-mvumntzf` | Activo (Standby para Gate 3) |
| **Docs Agent (singleton)** | `chat-mvumnuo0` | Activo (Standby para Gate 3) |
| Hotfix Pod (`WF-FAQ-001` cerrado) | `chat-mvsinhfs` / `hm0` / `hs1` / `gsk` | 🔒 Cerrado |
| Cards sin asignar en carpeta La-Colonia | `chat-mvb65d24`, `chat-mvb65d3g` | Idle y sin rol. No usar sin reasignación explícita. |

## 7. Matriz de Propiedad de Archivos por Pod (`docs/sdd/sdd.md` §8, `PROD_ROOT = site/`) y Mutex

| Pod / Rol | Orden / Deps | Rutas Permitidas (Lock Exclusivo durante su turno) | Rutas Prohibidas |
|---|---|---|---|
| **GM (`chat-mvs8g0pm`)** | Permanente | `decisions.md`, `.agents/ipc/**`, `.agents/prompts/**` (y serialización del mutex global) | `site/src/**`, `site/tests/**`, `site/public/**`, `wireframes/**` (Regla de Oro #1: Cero ejecución directa) |
| **P0 — Scaffold & Tokens (`Pod Core Web`)** | ✅ **COMPLETADO (Wave 1)** | `.gitignore`, `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/vitest.config.ts`, `site/public/_headers`, `site/public/_redirects`, `site/src/env.d.ts`, `site/src/styles/**`, `site/src/layouts/**`, `site/tests/p0-scaffold.test.ts` | Asentado e inmutable |
| **P1 — Data Contracts (`Pod Core Web`)** | ✅ **COMPLETADO (Wave 2)** | `site/src/data/types.ts`, `site/src/data/business.ts`, `site/src/lib/facts.ts`, `site/src/lib/whatsapp.ts`, `site/src/content.config.ts`, `site/reports/missing-facts.json`, `site/tests/p1-data-contracts.test.ts` | Asentado e inmutable (solo lectura para P2, P3, P4) |
| **Wave 3A: P2 + P4 (`Pod Core Web`)** | ✅ **COMPLETADO (Wave 3A)** | `docs/core-web-architecture.md`, `site/src/lib/seo.ts`, `site/src/data/links.ts`, `site/public/robots.txt`, `site/src/pages/llms.txt.ts`, `site/src/assets/brand/**`, `site/src/components/**`, `site/tests/p2-p4-components-seo.test.ts` | Asentado e inmutable (solo lectura para Wave 4 P5) |
| **Wave 3B: P3 Copy & FAQ (`Pod Content & FAQ`)** | ✅ **COMPLETADO (Wave 3B)** | `docs/content-faq-architecture.md`, `site/src/content/pages/**` (8 `.md`), `site/src/content/faq/**` (8 `.yaml`), `site/tests/p3-copy-faq.test.ts` | Asentado e inmutable (solo lectura para Wave 4 P5) |
| **Wave 4: P5 — Page Assembly (`Pod Core Web`)** | ✅ **COMPLETADO (Wave 4)** | `docs/core-web-architecture.md`, `site/src/pages/*.astro` (8 rutas), `site/src/assets/img/**`, `site/public/og/**`, `site/tests/p5-pages.test.ts` | Asentado e inmutable (solo lectura para Wave 5 P6) |
| **Wave 5: P6 — QA & CI Gates (`Pod Core Web`)** | ✅ **COMPLETADO (Wave 5)** | `.github/workflows/**`, `site/scripts/qa/**`, `site/reports/**`, `site/tests/p6-qa-gates.test.ts`, `docs/core-web-architecture.md` | 114/114 tests en verde, 20/20 criterios de aceptación AC-01..AC-20 superados (`site/reports/ac-compliance-report.json`) |
| **Wave 6: P7 — Release** | ✅ **COMPLETADO Y DESPLEGADO (Wave 6)** | `site/wrangler.jsonc`, `site/dist/**` | Despliegue en Cloudflare Worker `la-colonia-cie` (Version ID `99ddd9a0-cbb1-409f-a01a-dad3bd1de631`) en `https://lacolonia.yurakchalen.com`. 8 rutas estáticas y activos GEO verificados 200 OK. |

### Matriz Sprint v2 (`docs/sdd/ui-refinement-sdd.md`)

| Pod / Rol | Orden / Deps | Rutas Permitidas (Lock Exclusivo durante su turno) | Rutas Prohibidas |
|---|---|---|---|
| **V2-P1 — Routes, Data & Tokens (`Pod Core Web`)** | ✅ **COMPLETADO (Sprint v2 Wave 1)** | `site/src/content.config.ts`, `site/src/data/**` (incl. `navigation.ts`, `photo-slots.ts`, `links.ts`), `site/src/lib/whatsapp.ts`, `site/src/styles/tokens.css`, `site/public/_redirects`, `site/package.json`, `site/package-lock.json`, `site/tests/p1-data-contracts.test.ts`, `site/tests/p0-scaffold.test.ts`, `docs/core-web-architecture.md` | 48/48 tests en verde. Code Audit APPROVED r1 (`IPC 040`). Asentado e inmutable para Wave 2. |
| **V2-P2 — UI Components (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO (Sprint v2 Wave 2)** | `site/src/components/Header.astro`, `Footer.astro`, `Card.astro`, `Hero.astro`, `Breadcrumb.astro`, `RockShape.astro`, `PriceTable.astro`, `site/src/styles/global.css`, `site/tests/p2-p4-components-seo.test.ts` (componentes), `docs/core-web-architecture.md` | 50/50 tests en verde. Code Audit APPROVED r1 (`IPC 043`). Asentado e inmutable para Wave 3. |
| **V2-P3 — Copy & FAQ (`Pod Content & FAQ`)** | ✅ **COMPLETADO (Sprint v2 Wave 2)** | `site/src/content/pages/**` (`tienda-escalada-quito.md`), `site/src/content/faq/**` (`tienda-escalada-quito.yaml`, `espacios.yaml`), `site/tests/p3-copy-faq.test.ts`, `docs/content-faq-architecture.md` | Asentado e inmutable para Wave 3 (V2-P5). 34/34 tests en verde. Code Audit APPROVED r1 (`IPC 049`), Live E2E QA APPROVED (`docs/qa-content-faq-briefing.md`). |
| **V2-P4 — SEO / Schema / GEO (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO (Sprint v2 Wave 2)** | `site/src/lib/seo.ts`, `site/src/components/SeoHead.astro`, `site/src/pages/llms.txt.ts`, `site/public/robots.txt`, `site/tests/p2-p4-components-seo.test.ts` (SEO cases), `docs/core-web-architecture.md` | `gymWithStoreSchema()`, `breadcrumbSchema`, `llms.txt` físico. Asentado e inmutable para Wave 3. |
| **V2-P5 — Page Assembly (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO (Sprint v2 Wave 3)** | `site/src/pages/*.astro` (eliminar `outdoor-store.astro`, crear `tienda-escalada-quito.astro`), `site/src/assets/img/**`, `site/tests/p5-pages.test.ts`, `docs/core-web-architecture.md` | 10/10 tests en verde. Code Audit APPROVED r1 (`IPC 055`). Asentado e inmutable para Wave 4. |
| **V2-P6 — QA, CI & Release (`Pod Core Web`: `chat-mvuqfuyz`)** | 🔒 **ACTIVO (Sprint v2 Wave 4)** | `site/scripts/qa/**`, `site/tests/p6-qa-gates.test.ts`, `site/reports/**`, `.github/workflows/**`, `CHANGELOG.md`, `README.md` | All `site/src/**` (solo lectura), `docs/sdd/sdd.md` |

**Suites rojas activas:**
- `Pod Core Web (Sprint v2 Wave 4: V2-P6 QA, CI & Release Gates)`: `site/tests/p6-qa-gates.test.ts` (AC-V2-01..15, regresión v1 AC-01..AC-20, Lighthouse CLS, JS budget, scanners en `site/scripts/qa/**`, reporte de aceptación `site/reports/ac-compliance-report.json`).
- **Suites asentadas inmutables Sprint v2 (100% GREEN obligatorio):** `site/tests/p0-scaffold.test.ts` (5 tests), `site/tests/p1-data-contracts.test.ts` (43 tests), `site/tests/p2-p4-components-seo.test.ts` (50 tests), `site/tests/p3-copy-faq.test.ts` (34 tests), `site/tests/p5-pages.test.ts` (10 tests) = **142/142 tests base asentados**.
**Numeración de migraciones:** no aplica (`X1`: cero base de datos).

### Sprint v3: Visual Restoration & Tech-Debt Remediation (`docs/sdd/techdebt-sdd.md`)

| Gate / Fase | Estado | Notas |
|---|---|---|
| **Gate 1 (v3 Architecture Blueprint)** | ✅ **BASELINE ESTABLECIDO (2026-10-30)** | `docs/sdd/techdebt-sdd.md` establecido por Yurak Chalen (IPC 061). |
| **Sprint v3 — Wave 1 (V3-P1 Visual Soul & Components)** | ❌ **RECHAZADO POR SOBERANO (2026-11-04, IPC 067)** | F1 concatenación Frankenstein (`page-content` + `<Content />` tras Mascot); F2 palabras prohibidas por `docs/copy-guide.md` ("somos la bomba", "parchar", "brutal", "finde"). |
| **Gate 1 (Wave 1.1 Rectification)** | ✅ **APROBADO POR YURAK CHALEN (2026-11-04)** | Backup verificado: commit `83d2ea6`, tag `v3-wave1-baseline`. |
| **Sprint v3 — Wave 1.1 (V3-P1.1 Copy Integration & Banned Word Purge)** | ✅ **COMPLETADO VÍA POD REAL — EN GATE 3 (IPC 073→079, 2026-11-04)** | Ejecutado y verificado en `morph-ctl history` en las 4 estaciones reales: Test-Writer `chat-mvumnvin` (IPC 073, 17 tests en `p5-pages.test.ts`) → Test-Auditor `chat-mvur9c1f` (IPC 074/075, Gate 2 PASS) → Executor `chat-mvurkekv` (IPC 077, 174/174 GREEN, `astro check` 0 err, `astro build` 8 rutas) → Code-Auditor `chat-mvurk9ro` (IPC 078, APPROVED r1) → Architect `chat-mvuqfuyz` (IPC 079). Verificado en vivo en `https://test.yurakchalen.com/` (200 OK). |
| **Sprint v3 — Wave 1.2 (V3-P1.2 Canonical SEO Hero)** | ✅ **COMPLETADO Y GATE 3 APROBADO (IPC 082→088, 2026-11-05)** | Ejecutado por el pod real (`175/175` GREEN). Gate 3 aprobado por Yurak Chalen (`IPC 088`), checkpoint `8d05e80` (`v3-wave1.2-checkpoint`). |
| **Sprint v3 — Wave 2 (V3-P2 Dual-Hierarchy Hero, Tokens & Interior Pages)** | ✅ **COMPLETADO VÍA POD REAL (IPC 090→095, 2026-11-05)** | Verificado en `morph-ctl history` (`179/179` GREEN). Checkpoint `5ac714f` (`v3-wave2-checkpoint`). |
| **Sprint v3 — Wave 2.5 (V3-P2.5 FAQ Badge & Gray Cement Slab Eradication)** | ✅ **COMPLETADO VÍA POD REAL (IPC 098→103, 181/181 GREEN)** | Ejecutado y verificado en `morph-ctl history` en las 4 estaciones reales (`098`→`099`→`100`→`101`→`102`→`103`). Checkpoint `e44e426` (`v3-wave2.5-checkpoint`). |
| **Sprint v3 — Wave 2.6 (V3-P2.6 Brand Images, Favicons, Interior Photo Slots & Href Audit)** | ✅ **COMPLETADO VÍA POD REAL Y DESPLEGADO A PRODUCCIÓN (183/183 GREEN, IPC 107→114)** | Ejecutado y verificado en `morph-ctl history` (`107`→`108`→`109`→`110`→`111`→`112`). `DIR-W2.6-01` (`/assets/brand/*` y `/og/tienda-escalada-quito.jpg` en `site/public/` — 0 404s), `DIR-W2.6-02` (`favicon.svg` + `favicon.ico` + `<link rel="icon">` en `BaseLayout.astro`), `DIR-W2.6-03` (imágenes reales en los `.photo-slot-hero`/`.photo-slot-item`/`.product-stage-slot` de las 7 páginas interiores reemplazando cajas vacías `.photo-placeholder`), `DIR-W2.6-04` (`SPEC-P5-V3-17` y `SPEC-P5-V3-18` en `p5-pages.test.ts` verificando 100% de `<img src>`, `og:image` y `<a href>`). |
| **Sprint v3 — Wave 2.7 (`V3-STAGING-ENV`: Staging No-Index & Zero-Cache Governance)** | ✅ **COMPLETADO VÍA POD REAL (185/185 GREEN, IPC 115→121)** | `DIR-STG-01` (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, `<meta name="robots">` dinámico en HTML de staging, `/robots.txt` con `Disallow: /` en `test.yurakchalen.com` sin alterar SEO de `lacolonia.yurakchalen.com`), `DIR-STG-02` (`Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0`, `Pragma: no-cache`, `Expires: 0`, `CDN-Cache-Control: no-store` en `site/scripts/staging-server.mjs`), `SPEC-P5-V3-19` y `SPEC-P5-V3-20` (27/27 en `p5-pages.test.ts`), `preview:staging` en `site/package.json`. Code Audit APPROVED r1 (`IPC 121`). |
| **Sprint v3 — Wave 3 (V3-P3 Honest QA & CSS Hygiene)** | ⏳ **PENDIENTE** | `site/scripts/qa/**`, `site/tests/p6-qa-gates.test.ts`, `site/reports/ac-compliance-report.json` |
| **Gate 3 (Release Soberano a Producción — Sprint v3 Wave 2.6)** | ✅ **APROBADO Y DESPLEGADO EN VIVO (2026-11-09, IPC 113/114)** | Yurak Chalen levantó formalmente `OD-16` (`IPC 113`) y autorizó el despliegue inmediato a `https://lacolonia.yurakchalen.com`. Desplegado con `npx wrangler deploy --env production` (**Version ID `6420b329-e9ac-4534-b791-f553b3a724ed`**), tag `v3-production-release-w2.6`. Las 8 rutas, `/assets/brand/mascota.svg`, `/assets/brand/isotipo-line-light.svg`, `/favicon.ico`, `/favicon.svg` y `/llms.txt` verificados `200 OK` en producción. |

### Matriz Sprint v3 (`docs/sdd/techdebt-sdd.md`)

| Pod / Rol | Orden / Deps | Rutas Permitidas (Lock Exclusivo durante su turno) | Rutas Prohibidas |
|---|---|---|---|
| **V3-P1 — Visual Soul & Components (`Pod Core Web`)** | ❌ **RECHAZADO (IPC 067) → rectificación en V3-P1.1** | `site/src/pages/index.astro`, `site/src/components/Hero.astro`, `site/src/components/Footer.astro`, `site/src/styles/global.css`, `site/src/assets/brand/**`, `site/src/assets/img/**`, `site/tests/p5-pages.test.ts`, `docs/core-web-architecture.md` | All `site/src/data/**` (read-only), `site/src/lib/**` (read-only), `site/src/content/**` (read-only) |
| **V3-P1.1 — Copy Integration & Banned Word Purge (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO (Sprint v3 Wave 1.1 Hotfix, IPC 079)** | `site/src/pages/index.astro`, `site/src/components/Hero.astro`, `FactBlock.astro`, `Faq.astro`, `site/src/styles/global.css`, `site/tests/p5-pages.test.ts`, `site/tests/p6-qa-gates.test.ts`, `docs/core-web-architecture.md` | 174/174 tests en verde (`p5` 17/17). Gate 2 PASS (`IPC 075`), Code Audit APPROVED r1 (`IPC 078`). En espera de Gate 3 Soberano. |
| **V3-P1.2 — Canonical SEO Hero (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO Y GATE 3 APROBADO (IPC 087/088)** | `site/src/pages/index.astro`, `site/src/content/pages/index.md`, `site/tests/p5-pages.test.ts` | 175/175 tests en verde (`p5` 18/18). Gate 2 PASS (`IPC 084`), Code Audit APPROVED r1 (`IPC 086`), Gate 3 Aprobado (`IPC 088`). |
| **V3-P2 — Dual-Hierarchy Hero, Tokens & Interior Pages (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO (Sprint v3 Wave 2, IPC 095)** | `site/src/styles/tokens.css`, `global.css`, `site/src/components/*.astro` (token cleanup + `Hero.astro`), `site/src/pages/*.astro`, `site/tests/p0-scaffold.test.ts`, `site/tests/p5-pages.test.ts` | 179/179 tests en verde (`p0` 6/6, `p5` 21/21). Gate 2 PASS (`IPC 092`), Code Audit APPROVED r1 (`IPC 094`). Checkpoint `5ac714f` (`v3-wave2-checkpoint`). |
| **V3-P2.5 — FAQ Badge & Pure White Canvas (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO VÍA POD REAL (181/181 GREEN, IPC 098→103)** | `site/src/components/Faq.astro`, `FactBlock.astro`, `site/src/styles/global.css`, `site/src/pages/*.astro`, `site/tests/p5-pages.test.ts` | 181/179 tests en verde (`p5` 23/23). Gate 2 PASS (`IPC 100`), Code Audit APPROVED r1 (`IPC 102`), reporte final (`IPC 103`). Checkpoint `e44e426` (`v3-wave2.5-checkpoint`). |
| **V3-P2.6 — Brand Images, Favicons, Interior Photo Slots & Href Audit (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO Y CODE AUDIT APPROVED (183/183 GREEN, IPC 111)** | `site/public/**`, `site/src/assets/img/**`, `site/src/layouts/BaseLayout.astro`, `site/src/pages/*.astro`, `site/src/styles/global.css`, `site/tests/p5-pages.test.ts`, `docs/core-web-architecture.md` | 183/183 tests en verde (`p5` 25/25). Gate 2 PASS (`IPC 109`), Code Audit APPROVED r1 (`IPC 111`). |
| **V3-P2.7 — Staging No-Index & Zero-Cache Governance (`Pod Core Web`: `chat-mvuqfuyz`)** | ✅ **COMPLETADO Y CODE AUDIT APPROVED (185/185 GREEN, IPC 121)** | `site/scripts/staging-server.mjs`, `site/package.json` | 185/185 tests en verde (`p5` 27/27). Gate 2 PASS (`IPC 119`), Code Audit APPROVED r1 (`IPC 121`). En espera de Gate 3 Soberano. |
| **V3-P3 — Honest QA & CSS Hygiene (`Pod Core Web`)** | ⏳ **PENDIENTE (Wave 3)** | `site/scripts/qa/**`, `site/tests/p6-qa-gates.test.ts`, `site/reports/**`, `site/src/styles/global.css` (deduplicación), `.github/workflows/**` | `site/src/pages/**` (read-only), `site/src/components/**` (read-only) |

**Suites rojas activas Sprint v3:**
- `Pod Core Web (Sprint v3 Wave 1: V3-P1 Visual Soul & Components)`: `site/src/pages/index.astro`, `Hero.astro`, `Footer.astro`, `global.css` — Tests de regresión 142+ + nuevos tests visuales AC-VR-01..09.
- **Suites asentadas inmutables (100% GREEN obligatorio):** v1 P0-P7 (114 tests) + v2 P0-P6 (142 tests) = **256+ tests base asentados**.
**Numeración de migraciones:** no aplica (`X1`: cero base de datos).
