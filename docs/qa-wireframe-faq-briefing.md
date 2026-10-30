# Pre-Inspection Briefing para Yurak (Gate 3 — Wireframe FAQ)

## Estado del Sistema & Rutas Verificadas
- **Ruta probada:** `http://localhost:8787/contacto.html` (resolviendo limpia a `/contacto` vía `npx wrangler dev`).
- **Estado de Red:** Servidor HTTP respondiendo con código 200 OK. Tiempo de carga óptimo, recursos locales de CSS y tipografías externas cargando sin bloqueos.
- **Cumplimiento de Tokens de Diseño:** Verificación al 100% de la paleta institucional de La Colonia CIE en tokens CSS puros:
  - Fondo de ítem cerrado: `--color-white` (`#FFFFFF`).
  - Borde del acordeón: `3px solid var(--color-charcoal)` (`#353939`).
  - Sombra lúdica (neobrutalismo): `6px 6px 0px var(--color-charcoal)`.
  - Indicador interactivo: Caja cuadrada naranja `--color-orange` (`#F37021`) con glifo `+` en charcoal.
  - Estado abierto: Cabecera con fondo `--color-yellow` (`#FFF32A`), texto charcoal y glifo alternado a `−`.
  - Anillo de foco accesible: `3px solid var(--color-orange)` con offset de `3px`.

## Hallazgos Visuales & Detalles de Experiencia
- **Comportamiento Multi-Viewport:**
  - **Mobile (375x667 y 390x844):** Verificado sin desbordamiento horizontal (`scrollWidth === innerWidth === 375px/390px`). Los textos se adaptan de forma natural al ancho del dispositivo sin truncamiento de títulos ni desfase de márgenes.
  - **Tablet (768x1024):** El contenedor `.container` centra perfectamente la cuadrícula del acordeón, manteniendo proporciones armónicas respecto al mapa superior y al footer.
  - **Desktop (1280x800 y 1440x900):** Estructura fluida con máxima legibilidad, espaciado uniforme de 1rem entre tarjetas y respuesta instantánea al cursor.
- **Interacción y Accesibilidad (AC5):**
  - Implementación con elementos semánticos nativos `<details>` y `<summary>` con cero JavaScript adicional.
  - Navegación por teclado completa: `Tab` recorre secuencialmente cada pregunta activando el anillo naranja visible; `Enter` y `Espacio` alternan limpiamente la apertura/cierre.
  - Apertura simultánea permitida: el usuario puede comparar múltiples respuestas abiertas al mismo tiempo sin restricciones forzadas.
- **Evidencia Visual Registrada:**
  - `wireframe-faq-mobile-375-closed.png` (Mobile 375px cerrado)
  - `wireframe-faq-mobile-375-open.png` (Mobile 375px desplegado)
  - `wireframe-faq-tablet-768.png` (Tablet 768px desplegado)
  - `wireframe-faq-desktop-1280-closed.png` (Desktop 1280px cerrado)
  - `wireframe-faq-desktop-1280-open.png` (Desktop 1280px desplegado con anillo de foco)
  *(Archivos guardados en `.agents/qa/wf-faq-001/`)*.

## Telemetría de Navegador
- **Errores de Consola:** 0 excepciones JavaScript no controladas, 0 rechazos de promesas, 0 errores de hidratación o scripts intrusivos.
- **Waterfall de Red:** 100% de assets CSS, SVG e iframes cargados con éxito (200 OK). Las solicitudes de telemetría de Google Maps operan aisladas dentro del iframe sin contaminar el DOM principal.
- **Resiliencia & Animaciones:** Respeto a accesibilidad (`prefers-reduced-motion`) implementado para transiciones de hover.

## Ruta Recomendada de Inspección Humana
1. **Inspección en Navegador / Móvil:** Abrir `http://localhost:8787/contacto.html` y desplazarse hasta la sección *"Preguntas frecuentes"*, situada inmediatamente después del mapa de ubicación y antes del footer.
2. **Prueba Interactiva y Teclado:** Usar la tecla `Tab` para enfocar la primera pregunta (*"¿Necesito experiencia previa para empezar a escalar?"*), pulsar `Enter` para abrirla, verificar el cambio a fondo amarillo y el glifo `−`, y pulsar `Tab` nuevamente para abrir una segunda pregunta simultáneamente.
3. **Verificación de Enlaces Directos:** Desplegar la pregunta *"¿Cómo reservo mi cupo y realizo el pago?"* y validar que el enlace a WhatsApp abra con el mensaje preconfigurado hacia el número de contacto.
