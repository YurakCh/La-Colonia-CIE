# Pre-Inspection Briefing para Yurak (Gate 3 — Content & FAQ)

## Estado del Sistema & Rutas Verificadas
- **Dominio auditado:** Wave 3B (`Package P3: Copy & FAQ Content Collections`).
- **Colecciones de contenido validadas (16/16 archivos):**
  - **Páginas Markdown (`site/src/content/pages/*.md`):** `index.md`, `cursos.md`, `espacios.md`, `planes.md`, `danza-aerea.md`, `muro-movil.md`, `outdoor-store.md`, `contacto.md`.
  - **Preguntas frecuentes YAML (`site/src/content/faq/*.yaml`):** `index.yaml`, `cursos.yaml`, `espacios.yaml`, `planes.yaml`, `danza-aerea.yaml`, `muro-movil.yaml`, `outdoor-store.yaml`, `contacto.yaml`.
- **Servidor Dev & Estado de Red:** Servidor local activo en `http://localhost:4321`. HTTP 200 OK en ruta raíz, waterfall limpio y CSS institucional cargado correctamente.
- **Topología de Rutas y Próxima Ola:** De acuerdo con `decisions.md` §2 y §7, las páginas físicas `site/src/pages/*.astro` para las 8 rutas se ensamblan en Wave 4 (`Pod P5 — Page Assembly`). En esta fase Wave 3B se verificó exhaustivamente el 100% de los datos fuente, frontmatters, metadatos SEO y respuestas AEO que alimentarán dichas páginas.
- **Compilación y Pruebas Unitarias/Regresión:**
  - `astro check`: 0 errores, 0 advertencias.
  - `astro build`: Compilación estática exitosa con 0 errores.
  - `vitest run tests/p3-copy-faq.test.ts`: **29/29 tests en verde**.
  - Regresión completa (`vitest run`): **96/96 tests en verde** (P0, P1, P2-P4 y P3).

## Hallazgos Visuales & Detalles de Experiencia
- **Comportamiento Multi-Viewport (`http://localhost:4321`):**
  - **Mobile (390x844):** Verificado en Chromium. `scrollWidth <= innerWidth`, sin desbordamiento horizontal ni bleeding (`overflow-x`).
  - **Tablet (768x1024):** Proporciones visuales estables, alineación limpia y márgenes simétricos.
  - **Desktop (1440x900):** Escala de tipografía y espaciados de acuerdo con los tokens institucionales.
- **Estructura y Redacción AEO (Answer Engine Optimization):**
  - Las 32 preguntas frecuentes cumplen la regla mandatoria de responder de forma directa y concluyente en la primera oración.
  - Rango de extensión estrictamente controlado entre 35 y 70 palabras por respuesta para favorecer citas precisas en motores de búsqueda generativa (AI Overviews, ChatGPT, Perplexity).
- **Gating de Hechos no Confirmados (`Fact<T>`):**
  - Todas las preguntas que involucran datos clasificados como `unknown` (ej. altura no confirmada de muro de cuerda, tarifas no validadas) cuentan con directiva `requires[]` vinculada a `site/src/data/business.ts`. Al procesarse con `resolveFaq()`, son filtradas automáticamente para evitar cualquier promesa falsa o dato impreciso.
- **Integridad Dialectal y Reglas de Marca:**
  - Español ecuatoriano formal/cercano (`es-EC`), con tuteo natural y cero voseo rioplatense (`tenés`, `querés`, `sumate`).
  - Cero apariciones de términos prohibidos (`magnesia`, `soga`, `cero riesgos`, `100% seguro`, `brutal`, `rocodromo`).
  - Cero números de teléfono antiguos (`98 319 4361`, `98 471 9495`). Uso exclusivo del WhatsApp oficial `+593 99 920 1024`.

## Telemetría de Navegador
- **Errores de Consola:** 0 excepciones JavaScript no capturadas, 0 rechazos de promesas, 0 advertencias de hidratación de Astro.
- **Waterfall de Red:** Recursos CSS cargados con código HTTP 200 y parsing inmediato.
- **Resiliencia en Rutas de Rescate:** Solicitudes a rutas aún no ensambladas (`/cursos`, etc.) son gestionadas limpiamente sin volcados de pila ni fallas de servidor.

## Ruta Recomendada de Inspección Humana
1. **Inspección de Colecciones de Páginas:** Revisar `site/src/content/pages/` y validar que cada uno de los 8 archivos `.md` contiene su frontmatter completo (`route`, `title`, `description`, `h1`, `ogImage`, `factBlock`).
2. **Inspección de Colecciones FAQ:** Abrir `site/src/content/faq/` para verificar las 32 preguntas y comprobar la estructura AEO directa en la primera oración y los filtros `requires[]`.
3. **Verificación de Suite Automatizada:** Ejecutar en terminal `cd site && npx vitest run tests/p3-copy-faq.test.ts` para constatar los 29 tests en verde que blindan el contrato de contenidos de La Colonia CIE.
