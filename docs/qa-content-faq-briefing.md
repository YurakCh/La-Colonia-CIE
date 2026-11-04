# Pre-Inspection Briefing para Yurak (Gate 3 — Sprint v2 Wave 2: Content & FAQ)

## Estado del Sistema & Rutas Verificadas
- **Dominio auditado:** `content-faq` (Sprint v2 Wave 2 — Package V2-P3 Copy & FAQ Migration).
- **Colecciones de contenido validadas:**
  - `site/src/content/pages/tienda-escalada-quito.md` (creado: ruta canónica `/tienda-escalada-quito`, title de 52 caracteres arbitrado bajo la cota de 60, h1 de 61 caracteres, descripción de 154 caracteres, 2 secciones temáticas, cero términos de comercio electrónico).
  - `site/src/content/faq/tienda-escalada-quito.yaml` (creado: 4 ítems AEO de 35–70 palabras, 3 ítems renderizables y 1 condicional vinculado al hecho `store.brands`).
  - `site/src/content/faq/espacios.yaml` (actualizado: ítem cross-domain inyectado `donde-compro-pies-de-gato-quito` apuntando a la tienda física en Av. República / Plaza de las Américas).
  - Eliminación definitiva certificada: `site/src/content/pages/outdoor-store.md` y `site/src/content/faq/outdoor-store.yaml` borrados del repositorio.
- **Rutas en Servidor Dev (`http://localhost:4321`):**
  - `/espacios`: 200 OK. Renderiza en vivo el nuevo ítem cross-domain de preguntas frecuentes sobre compra de pies de gato en Quito.
  - Nota de arquitectura de rutas: La página Astro física `site/src/pages/tienda-escalada-quito.astro` está reservada para ensamblaje en Wave 3 (`Pod Core Web: V2-P5 Page Assembly`) de acuerdo con la matriz de `decisions.md` §7.
- **Batería de Pruebas Unitarias y Regresión:**
  - Vitest target `p3-copy-faq.test.ts`: **34/34 tests en verde**.
  - Regresión combinada con Wave 1 y Wave 2 (`p0`, `p1`, `p2-p4`, `p3`): **132/132 tests en verde**.

## Hallazgos Visuales & Detalles de Experiencia
- **Comportamiento Multi-Viewport (`/espacios`):**
  - **Mobile (390x844):** Verificado en Chromium DevTools. `scrollWidth <= innerWidth` estricto (487px/502px), sin desbordamiento horizontal ni pérdidas en el margen derecho.
  - **Tablet (768x1024):** Alineación centrada de bloques y acordeones de preguntas frecuentes.
  - **Desktop (1440x900):** Estructura armónica y visualmente consistente con los tokens de diseño institucional.
- **Interacción con FAQ Inyectado (`donde-compro-pies-de-gato-quito`):**
  - Verificado en el DOM: el acordeón semántico `<details id="donde-compro-pies-de-gato-quito">` se encuentra presente y activo en `/espacios`.
  - Al interactuar (`click` en `<summary>`), el componente abre de forma fluida mostrando la respuesta directa ("Puedes adquirir pies de gato directamente en la tienda física de La Colonia ubicada en la Av. República frente a Plaza de las Américas..."), respetando el rango de 50 palabras.
- **Gating de Hechos no Confirmados (`Fact<T>`):**
  - En `espacios.yaml`, el ítem `zona-slackline-equilibrio` condicionado a `features.slackline` (`unknown`) permanece filtrado de la UI.
  - En `tienda-escalada-quito.yaml`, el ítem condicionado a `store.brands` (`unknown`) queda filtrado deterministicamente por `resolveFaq()`.
- **Integridad de Vocabulario y Dialecto `es-EC`:**
  - 100% erradicación del término obsoleto *"Outdoor Store"*, sin menciones a compra en línea, carritos ni despachos nacionales.
  - Uso estricto de *"magnesio"*, *"pies de gato (zapatos de escalada)"*, tuteo formal ecuatoriano y cero voseo.

## Telemetría de Navegador
- **Errores de Consola:** 0 excepciones JavaScript no capturadas, 0 rechazos de promesas, 0 fallas de hidratación en la ruta `/espacios`.
- **Waterfall de Red:** Hojas de estilos y componentes cargando con HTTP 200/304 limpios.

## Ruta Recomendada de Inspección Humana
1. **Inspección de Colección Tienda:** Revisar `site/src/content/pages/tienda-escalada-quito.md` para constatar los metadatos frontmatter (`title`, `description`, `factBlock`) y la ausencia de términos anglosajones de tienda online.
2. **Prueba Interactiva en `/espacios`:** Navegar en navegador a `http://localhost:4321/espacios`, desplazarse a la sección de Preguntas Frecuentes y pulsar la pregunta *"¿Dónde compro pies de gato en Quito?"* para confirmar el despliegue de la respuesta orientada a la tienda física.
3. **Verificación Automatizada:** Ejecutar en terminal `cd site && npx vitest run tests/p3-copy-faq.test.ts` para validar los 34 tests en verde que blindan la migración de contenidos hacia la nueva ruta de tienda.
