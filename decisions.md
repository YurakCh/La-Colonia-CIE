# decisions.md: registro operativo de La Colonia CIE

> Lo mantiene el GM (`chat-mvs8g0pm`). Registra decisiones operativas (ODR/OD), el estado de los pods, la propiedad de archivos y los mutex.
> **Cascada normativa vigente (`docs/sdd/sdd.md` v1.0):**
> (1) Decisiones de propietario (`OD-01`…`OD-09` en `docs/sdd/sdd.md` §1.3) → (2) `docs/copy-guide.md` → (3) `.agents/rules/brand-rules.md` → (4) `docs/seo-plan.md` → (5) Estrategia UX (`docs/sdd/sdd.md` §2) → (6) `decisions.md`, `.agents/rules/alcance_proyecto.md`, `docs/*.md` → (7) `wireframes/*.html` (solo layout; su copy queda reemplazado).

## 1. Baseline del proyecto (actualizado 2026-10-30)

| Campo | Valor |
|---|---|
| Proyecto | La Colonia — Centro Integral de Escalada (Quito, EC) |
| Workspace | `C:\Users\yurak\Documents\Proyectos\La-Colonia` |
| Subcarpeta de Producción (`PROD_ROOT`) | `site/` (`C:\Users\yurak\Documents\Proyectos\La-Colonia\site`) |
| Remote | `https://github.com/YurakCh/La-Colonia-CIE.git` (rama `main`, **público**) |
| Último commit | `86aa8ba` `feat(wireframes): agregar componente FAQ extensible y ajustar isotipo de lema` |
| Especificación Maestra | `docs/sdd/sdd.md` v1.0 (**Gate 1 Approved — Ready for GM Pod Slicing**, 2026-10-30) |
| Guías normativas | `docs/copy-guide.md` (voz `es-EC`, glosario, lista prohibida) · `docs/seo-plan.md` (SEO/GEO/AEO) · `.agents/rules/brand-rules.md` |
| Stack de producción | Astro (`output: 'static'`, `lang="es-EC"`, 8 rutas) en `site/` + Vanilla CSS (tokens) + JS vanilla mínimo (<2 KB nav toggle) → Cloudflare Worker `la-colonia-cie` (`site/public/_headers`, `site/public/_redirects`; despliegue activo en `lacolonia.yurakchalen.com`, Version ID `99ddd9a0-cbb1-409f-a01a-dad3bd1de631`) |
| Código de producción | **P0 a P7 completados (114/114 tests en verde, 20/20 criterios AC-01..AC-20 superados). Sitio oficial desplegado y verificado en producción.** |
| Despliegue en producción | Worker `la-colonia-cie` → `https://lacolonia.yurakchalen.com` (Version ID `99ddd9a0-cbb1-409f-a01a-dad3bd1de631`, sirve `site/dist/`, 8 rutas + GEO verificados HTTP 200 OK) |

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

## 5. Estado inicial de hechos de negocio (`site/src/data/business.ts` según SDD §3.2)

- **`confirmed` (se renderiza en UI + JSON-LD + `llms.txt`):** `nap.legalName`, `nap.shortName`, `nap.streetAddress` (`Av. República N35-231 y Francisco Hernández`), `nap.landmark` (`frente a Plaza de las Américas`), `nap.locality` (`Quito`), `nap.country` (`EC`), `nap.phoneE164` (`+593999201024`), `nap.whatsappE164` (`+593999201024`), `nap.instagram` (`https://www.instagram.com/lacolonia.cie/`), `features.autoBelay` (`true`), `features.ropeWall` (`true`), `features.boulder` (`true`), `features.trainingZone` (`true`).
- **`pending` (se renderiza en UI con nota *"pendiente de confirmación"*; EXCLUIDO de JSON-LD y `llms.txt`):** `hours` (L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00), precios de cursos de RRSS (`$90` niños 5–15 / `$110` adultos 16+ / vacacional desde `$25`).
- **`unknown` (NO se renderiza en UI ni JSON-LD ni `llms.txt`; se registra en `site/reports/missing-facts.json` — 46 rutas `unknown`, 4 `pending`):** `features.ropeWallHeightM`, `dayPass.price`, `dayPass.includes` (detalle exacto), `firstVisit`, `aerial.*` (precio/horario), `mobileWall.*` (specs/precio), `kids.openAccess`, `promos.*` (detalles/precios), `gear.brands`, `gear.lastRenewal`, `gear.inspectionFrequency` (bloque *Equipo y seguridad* oculto por `R-D5` / `AC-07`), `annualPlans`.

## 6. Pods en el Canvas y Routing

| Rol / Pod | chatId | Estado |
|---|---|---|
| Morphy (meta-orquestador) | `main` | Activo |
| GM La Colonia | `chat-mvuq67p7` (`chat-mvs8g0pm`) | Activo |
| **Core Web — Domain Architect (`dev`)** | `chat-mvuqfuyz` | 🔄 Activo (Wave 5: `P6 QA & CI Gates`) |
| **Core Web — Test-Writer (`dev`)** | `chat-mvumnvin` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Test-Auditor (`dev`)** | `chat-mvur9c1f` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Executor (`dev`)** | `chat-mvurkekv` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Core Web — Code-Auditor (`dev`)** | `chat-mvurk9ro` | Activo (supervisado por `chat-mvuqfuyz`) |
| **Content & FAQ — Domain Architect (`dev`)** | `chat-mvuocyrt` | 🔒 Completado / En reposo (Wave 3B entregado y auditado) |
| **Content & FAQ — Test-Writer (`dev`)** | `chat-mvuocz19` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Test-Auditor (`dev`)** | `chat-mvuocz99` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Executor (`dev`)** | `chat-mvuod0bb` | Activo (supervisado por `chat-mvuocyrt`) |
| **Content & FAQ — Code-Auditor (`dev`)** | `chat-mvuod0is` | Activo (supervisado por `chat-mvuocyrt`) |
| **E2E QA Companion (singleton)** | `chat-mvumntzf` | Activo |
| **Docs Agent (singleton)** | `chat-mvumnuo0` | Activo |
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

**Suites rojas activas:**
- Ninguna suite roja activa. Proyecto 100% completado y en producción.
- **Suites asentadas inmutables (100% GREEN obligatorio):** `site/tests/p0-scaffold.test.ts` (5 tests), `site/tests/p1-data-contracts.test.ts` (30 tests), `site/tests/p2-p4-components-seo.test.ts` (32 tests), `site/tests/p3-copy-faq.test.ts` (29 tests), `site/tests/p5-pages.test.ts` (10 tests) y `site/tests/p6-qa-gates.test.ts` (8 tests) = **114/114 tests base asentados**.
**Numeración de migraciones:** no aplica (`X1`: cero base de datos).
