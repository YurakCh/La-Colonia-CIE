# Pre-Inspection Briefing para Yurak (Gate 3 — Core Web)

## Estado del Sistema & Rutas Verificadas
- **Dominio auditado:** `core-web` (Wave 4 — Package P5 Page Assembly).
- **Rutas públicas probadas en vivo (8/8 rutas activas):**
  - `/` (Inicio): 200 OK
  - `/cursos` (Cursos y Clases): 200 OK
  - `/espacios` (Instalaciones y Zonas): 200 OK
  - `/planes` (Tarifas y Pases): 200 OK
  - `/danza-aerea` (Danza Aérea y Telas): 200 OK
  - `/muro-movil` (Muro Móvil y Eventos): 200 OK
  - `/outdoor-store` (Tienda de Montaña): 200 OK
  - `/contacto` (Ubicación y Horarios): 200 OK
- **Activos SEO/GEO en vivo:**
  - `/robots.txt`: 200 OK (Reglas específicas para rastreadores de IA y motores de búsqueda).
  - `/llms.txt`: 200 OK (Resumen estructurado de la entidad y rutas públicas).
  - `/sitemap-index.xml`: 200 OK (Índice de sitemaps generado automáticamente por Astro).
- **Cumplimiento de Tokens de Diseño:**
  - Paleta institucional implementada al 100%: `--color-yellow` (`#FFF32A`), `--color-orange` (`#F37021`), `--color-brown` (`#A1490C`), `--color-lilac` (`#C0B6BB`), `--color-charcoal` (`#353939`), `--color-white` (`#FFFFFF`).
  - Estilo visual consistente con wireframes aprobados: bordes definidos de 3px en charcoal, sombras de corte lúdico (`--shadow-playful: 6px 6px 0px var(--color-charcoal)`), y cajas cuadradas para elementos interactivos.
  - Tipografía institucional jerarquizada: títulos en `Noyh Geometric` / `Outfit`, textos de cuerpo en `Montserrat`.
  - Lema oficial stacked: `VIVE / RESPIRA / ESCALA / REPITE` renderizado sobre superficies oscuras.
- **Compilación y Batería de Pruebas:**
  - `astro check`: 0 errores, 0 advertencias, 5 hints tipográficos benignos.
  - `astro build`: Compilación estática de 8 páginas completada con éxito en `site/dist/`.
  - Vitest: **106/106 tests en verde** (P0 Scaffold 5/5, P1 Data Contracts 30/30, P2+P4 Components & SEO 32/32, P3 Copy & FAQ 29/29, P5 Page Assembly 10/10).

## Hallazgos Visuales & Detalles de Experiencia
- **Comportamiento Multi-Viewport (`http://localhost:4321`):**
  - **Mobile (390x844):** Verificado en Chromium. `scrollWidth <= innerWidth` estricto en las 8 rutas. Ausencia total de desbordamiento horizontal (`overflow-x`). Menú móvil interactivo con botón hamburguesa accesible mediante atributo reactivo `aria-expanded`.
  - **Tablet (768x1024):** Cuadrículas de tarjetas y bloques informativos centrados de forma armónica, con legibilidad óptima y espaciado proporcional.
  - **Desktop (1440x900):** Estructura amplia, banners Hero con llamadas a la acción prominentes, footer completo con enlaces internos cruzados y datos de contacto oficiales.
- **Interacciones & Accesibilidad (WCAG 2.1 AA):**
  - Enlace de salto a contenido (`.skip-link`) funcional en todas las páginas apuntando a `#contenido`.
  - Acordeones FAQ semánticos construidos con `<details>` y `<summary>`: al hacer clic, la cabecera activa el fondo institucional amarillo `--bg-energy` (`#FFF32A`) y despliega la respuesta instantáneamente sin fricción ni scripts externos.
  - Tabla de tarifas en `/planes`: Estructura accesible con elemento `<caption>`, cabeceras `scope="col"`, y mención visible de confirmación pendiente para precios y horarios de acuerdo con la directiva `OD-05`.
  - Canales de conversión: Botones CTA de WhatsApp configurados como deep links directos (`wa.me/593999201024?text=...`) al número oficial único `+593 99 920 1024`.
  - Blindaje de Hechos (`Fact<T>`): El bloque condicional *"Equipo y seguridad"* en `/espacios` permanece completamente oculto (`equipoSeguridadRendered = false`) al contar con campos `unknown` en `business.ts`, respetando `R-D5` y `AC-07`.

## Telemetría de Navegador
- **Errores de Consola:** **0 errores, 0 excepciones no controladas, 0 rechazos de promesas**. Telemetría limpia en todas las páginas navegadas.
- **Waterfall de Red:** Carga inmediata de hojas de estilo globales (`global.css`), isotipos vectoriales SVG (`isotipo-color.svg`, `isotipo-line.svg`, `mascota.svg`) con código HTTP 200 OK.
- **Datos Estructurados (JSON-LD):** Los nodos `<script type="application/ld+json">` se procesan con JSON sintácticamente válido y emiten entidades `BreadcrumbList`, `SportsActivityLocation` + `Organization`, y `FAQPage`.
- **Rutas de Rescate:** Rutas no existentes (como `/ruta-inexistente-404`) son capturadas limpiamente por el manejador 404 estático sin exponer volcados de error ni rutas internas.

## Ruta Recomendada de Inspección Humana
1. **Inspección en Móvil / Viewport Estrecho (390x844):** Abrir `http://localhost:4321/` en el navegador con emulación móvil. Pulsar el botón hamburguesa del menú de navegación, verificar la apertura limpia de los 9 enlaces (`aria-expanded="true"`), y pulsar el enlace *"Saltar al contenido"* con teclado (`Tab`).
2. **Inspección de Tarifas y Conversión:** Navegar a `http://localhost:4321/planes`. Verificar la tabla de tarifas y pulsar el botón *"Escríbenos a WhatsApp"* para confirmar que el enlace redirige al número `+593 99 920 1024` con el mensaje preformateado.
3. **Inspección de Preguntas Frecuentes y Caso Borde:** Visitar `http://localhost:4321/contacto`, desplazarse a la sección de preguntas frecuentes y pulsar la primera pregunta para validar el resaltado amarillo. Luego intentar ingresar a `http://localhost:4321/ruta-aleatoria` para constatar la página de rescate 404 limpia.
