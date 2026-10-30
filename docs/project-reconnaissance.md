# Reconocimiento del proyecto: La Colonia CIE

> Autor: GM La Colonia (`chat-mvs8g0pm`) · Fecha: 2026-10-28 · Arquetipo: B (auditoría forense / reconocimiento)
> Alcance: solo lectura sobre el repositorio. No se tocó código, wireframes ni assets.

## 0. Resumen ejecutivo

| Área | Estado | Comentario |
|---|---|---|
| Visión y alcance | 🟢 Definido | `alcance_proyecto.md` es claro: sitio estático, SEO y reservas que terminan en WhatsApp. |
| Marca | 🟢 Sólida | `brand-rules.md` sale del manual oficial (paleta, tipografía, lockups, mascota). |
| Prototipo | 🟡 Avanzado | 8 páginas HTML con la paleta oficial, publicadas en un Worker. Hay datos que no coinciden y faltan páginas. |
| Base técnica (Astro) | 🔴 Inexistente | No hay `package.json`, Astro, tests, linter ni CI. Phase 0 es obligatoria. |
| Gobernanza / specs | 🔴 Incompleta | No existen `SDD.md` ni `AGENTS.md`. La cascada de especificación está rota. |
| Integridad de datos | 🔴 Bloqueante | Hay dos teléfonos y dos direcciones, el precio del pase diario sale con dos valores y los horarios no tienen fuente. |

**Conclusión:** el proyecto tiene buen insumo de producto y marca, pero aún no tiene código de producción. Antes de abrir el Gate 1 hay que (a) resolver las discrepancias de datos con el cliente, (b) fijar el target de despliegue y (c) ejecutar la Phase 0.

---

## 1. Visión, audiencia y restricciones

### 1.1 Visión
Una presencia web **estática, muy rápida e indexable** que funcione como tarjeta de presentación del centro de escalada en Quito. Debe informar sobre servicios y precios y llevar al usuario por un **flujo de reserva híbrido** que termina en contacto humano por WhatsApp (pago por transferencia y comprobante).

### 1.2 Audiencia (inferida de `investigacion_colonia.md` y del manual)
- **Principiantes y curiosos** (clase de prueba, pase diario y promos temáticas).
- **Padres** con hijos de 5 a 15 años (curso de niños a $90/mes).
- **Adultos recurrentes** (curso de adultos a $110/mes con acceso libre).
- **Familias de fin de semana** (paquete familiar a $8/pax).
- **Clientes B2B o eventos** (muro móvil) y **compradores de equipo** (outdoor store).
- Tono: **enérgico, lúdico e irreverente**, centrado en la comunidad (la hormiga y la colonia), sin aire corporativo.

### 1.3 Restricciones arquitectónicas (invariantes propuestos para `SDD.md`)
| # | Restricción | Fuente |
|---|---|---|
| R1 | Astro en modo SSG (`output: 'static'`). Cero SSR y cero backend propio. | alcance §2 |
| R2 | Vanilla CSS basado en tokens. Prohibidos Tailwind y Bootstrap. | alcance §2 |
| R3 | JS vanilla solo donde haga falta (menú y validaciones menores). | alcance §2 |
| R4 | Hosting en Cloudflare (CDN y HTTPS). **Falta decidir si Pages o Workers Static Assets** (ver §4.1). | alcance §2 / `wrangler.jsonc` |
| R5 | Sin base de datos, sin pasarela de pago y sin CMS. El contenido vive en el repo (Markdown o colecciones de Astro). | alcance §4 |
| R6 | La paleta oficial del manual manda. Prohibidos `#FFDC00`, `#E05B2B` y `#D4A373`. | brand-rules §2 |
| R7 | HTML semántico, Grid/Flexbox y contraste AA. | brand-rules §9 |
| R8 | La mascota no reemplaza al logo en navegación ni en documentos formales. | brand-rules §5 |

> [!WARNING]
> **Conflicto de skill global:** el skill `morphy-pipeline-system` trae guardrails de otro proyecto: tokens "Utilitarian Craft" (`#0C0E12`, `#FF6B35`), D1, migraciones SQL, validación WebP con magic bytes y R2. **Nada de eso aplica a La Colonia.** Aquí no hay base de datos ni uploads, y los tokens salen de `brand-rules.md`. Hay que declararlo explícitamente en `SDD.md` para que los pods no lo hereden por error.

---

## 2. Inventario de assets

### 2.1 Documentación de reglas (`.agents/rules/`, no versionada por `.gitignore`)
| Archivo | Contenido | Estado |
|---|---|---|
| `alcance_proyecto.md` | Visión, stack, sitemap y fuera de alcance | ✅ Vigente (usa Pages; contrastar con R4) |
| `brand-rules.md` | Personalidad, paleta, tipografía, lockups, mascota, iconografía y contacto | ✅ Fuente de verdad de diseño |
| `investigacion_colonia.md` | Tarifario y servicios sacados de redes sociales | ⚠️ Datos de RRSS sin validar con el cliente y referencia a una imagen que no existe |
| `componentes/REGISTRO_COMPONENTES.md` | Índice de módulos | ❌ Enlaza `01-core-css.md`, `02-layout-js.md` y `06-activities.md`, que **no existen** |

### 2.2 Tokens de diseño (de `brand-rules.md`, ya aplicados en `wireframes/style.css`)
| Token | HEX | Uso |
|---|---|---|
| `--color-yellow` | `#FFF32A` | Campo dominante, fondos de sección y hero |
| `--color-orange` | `#F37021` | CTA y acentos |
| `--color-brown` | `#A1490C` | Enlaces y superficies cálidas |
| `--color-lilac` | `#C0B6BB` | Neutros, lema sobre oscuro |
| `--color-charcoal` | `#353939` | Texto, bordes, header y footer |
| `--color-white` | `#FFFFFF` | Canvas |

Tipografía: **Noyh Geometric** (comercial, Fontfabric, **licencia pendiente**) con fallback **Outfit** para títulos, y **Montserrat** para cuerpo y descriptores. Hoy se cargan desde Google Fonts con `@import`, lo que bloquea el render y depende de un tercero.

**Contraste calculado (WCAG 2.x, aproximado):**
| Par | Ratio | Veredicto |
|---|---|---|
| Carbón sobre amarillo | ≈ 10.1:1 | ✅ AA/AAA |
| Blanco sobre carbón | ≈ 11.7:1 | ✅ |
| Lila sobre carbón / carbón sobre lila | ≈ 5.9:1 | ✅ AA |
| Café `#A1490C` sobre blanco (enlaces) | ≈ 6.0:1 | ✅ AA |
| Carbón sobre naranja (`.btn-primary`) | ≈ 4.0:1 | ⚠️ Solo AA para texto grande. Vale en botones de 1.2rem en bold 700; **no** sirve para texto pequeño. |
| Naranja sobre blanco (texto) | ≈ 2.9:1 | ❌ No usar naranja como color de texto sobre blanco |
| `.footer__signature` (blanco al 45 % sobre carbón) | ≈ 3.7:1 | ❌ Falla AA en 0.75rem |

### 2.3 Logos y marca (`Brand-docs-do-not-upload-anywhere/`, ignorado en git ✅)
- `manual_marca.ai` (18.7 MB, 46 páginas). Hay una copia idéntica en `LOGOS/LA COLONIA/manual_marca (1).ai`.
- `logo-color.jpeg` y `Logos_La Colonia/` (4 artes en JPG/PNG de la "Mesa de trabajo 1"). **No hay SVG maestro exportado del manual** fuera de los SVG del wireframe.
- Logos de terceros: **La Cabra, Monkey Holds, Petzl, Pulvapies y Técnicas Verticales / Vertical Evolution**. Parecen aliados o marcas del outdoor store. **No hay especificación de uso** y una sección de aliados no está en el alcance. Usarlos en web pide autorización de marca.

### 2.4 Wireframes
**`wireframes/` (vigente, desplegado):**
- Páginas: `index`, `planes`, `cursos`, `espacios`, `contacto`, `danza-aerea`, `muro-movil` y `outdoor-store`. Más `style.css` (635 líneas, tokens oficiales).
- Assets: `isotipo-color.svg`, `isotipo-line.svg`, `isotipo-line-light.svg`, `mascota.svg` y `climber.jpg` (foto de stock **sin licencia ni procedencia documentada**).
- `wrangler.jsonc`: Worker `la-colonia-cie` con assets en `"."` y dominio custom `lacolonia.yurakchalen.com`.
- Cambio sin commitear: el lema de `index.html` pasó de `isotipo-color.svg` a `isotipo-line-light.svg`. La clase `.isotipo-color` ahora tiene un nombre engañoso.

**`wireframes copy/` (legado, ❌ versionado y publicado en GitHub):**
- Usa la **paleta prohibida** (`#FFDC00`, `#E05B2B`, `#D4A373`) e Inter, y referencia `../img/colonia_referencia.jpg`, que no existe.
- Recomendación: **eliminarlo del árbol** (el historial git lo conserva). Hoy contamina el contexto de los agentes.

**`img/`:** `La-Colonia-Muro.externo-hombre-escalando.png` (1.5 MB PNG, sin uso en wireframes). Candidata a hero real; requiere pipeline `astro:assets` con salida AVIF/WebP.

### 2.5 Cobertura de sitemap: alcance contra wireframe
| Vista (alcance §3) | Wireframe | Gap |
|---|---|---|
| Inicio | `index.html` ✅ | CTA "Reserva tu pase" apunta a `contacto.html`, no a un flujo de reserva |
| Planes y precios | `planes.html` ✅ | Falta tabla comparativa (pase, mensualidad y anualidad). Las anualidades no tienen dato. |
| Cursos | `cursos.html` ✅ | Falta "entrenamiento avanzado" |
| Contacto y ubicación | `contacto.html` ✅ | Horarios sin fuente (ver §3) |
| **Reservas (flujo híbrido)** | ❌ No existe | Es el corazón funcional y no tiene prototipo |
| **FAQ** | ❌ No existe | Borrador con lorem, aprobado por alcance |
| **Waiver** | ❌ No existe | Borrador con lorem, aprobado por alcance |
| 404 con mascota | ❌ | Sugerido por brand-rules §5 |
| Espacios / Danza aérea / Muro móvil / Outdoor store | ✅ existen | **No están en el sitemap del alcance.** Hay que oficializarlas en `SDD.md`. Danza, muro y store no salen en el nav. |

---

## 3. Discrepancias de datos (bloquean el Gate 1)

> [!CAUTION]
> Regla 4 del GM: cero datos inventados. Estas inconsistencias **no pueden pasar a producción**. Necesitan confirmación del cliente, que se canaliza vía Yurak.

| # | Dato | Fuente A | Fuente B | Acción |
|---|---|---|---|---|
| D1 | Teléfono | WhatsApp `+593 99 920 1024` (investigación y wireframes) | `(+593) 98 319 4361` (manual de marca) | Confirmar cuál es el de reservas y si el otro es fijo o administrativo |
| D2 | Dirección | "Av. República y Hernández de Girón" (investigación y wireframes) | "Av. República N 35-231 y Francisco Hernandez" (manual) | Confirmar la dirección exacta para NAP/SEO local y JSON-LD |
| D3 | Pase diario | `$7.00` (`index.html`) | `~$7.50` (`planes.html`) | Precio único y sin "~". Una sola fuente de datos en el código. |
| D4 | Horarios | L–J 08–22, V 08–21, S–D 09–18 (`contacto.html`) | No aparecen en `investigacion_colonia.md` | Validar. Hoy deben tratarse como **no verificados**. |
| D5 | Anualidades | Las pide el alcance §3 | Sin dato en ninguna fuente | Pedir tarifa o quitarla del alcance |
| D6 | Datos bancarios (reservas) | Los pide el alcance §3 | Sin dato | Pedir al cliente. No publicar placeholders creíbles. |
| D7 | Fotos reales | La investigación promete fotos del cliente | Solo hay stock y una PNG | Pedir sesión o paquete de fotos y licencias |

---

## 4. Riesgos técnicos detectados

1. **Target de despliegue ambiguo (R4).** El alcance dice Cloudflare Pages, pero el prototipo ya corre como **Worker con Static Assets** y dominio custom. Cloudflare recomienda hoy Workers Static Assets para proyectos nuevos. Hace falta un ODR.
2. **Config expuesta.** `assets.directory: "."` en `wireframes/` publica todo el directorio, incluido `wrangler.jsonc`, salvo que exista un `.assetsignore`. En producción el directorio de assets debe ser `./dist`.
3. **Fuentes de terceros.** Google Fonts por `@import` (render-blocking, peticiones a terceros). Conviene self-hosting en woff2 con `font-display: swap` y subset latin.
4. **Imágenes pesadas.** Hay una PNG de 1.5 MB y un JPG sin dimensiones intrínsecas en el hero (`climber.jpg` sin `width`/`height`, lo que genera CLS). Hace falta `astro:assets`.
5. **Estilos inline masivos** en los wireframes (`style="..."`). En la migración deben pasar a componentes y clases.
6. **Enlaces de WhatsApp a mano.** URLs `wa.me` con texto sin codificar consistentemente (por ejemplo `$5` y tildes literales). Hace falta una utilidad tipada `buildWhatsAppUrl(message)` con `encodeURIComponent` y el número centralizado.
7. **Reservas sin backend.** "Controlar cupos y aforos" (alcance §3.5) **no se puede hacer** en un sitio SSG sin backend. Hay tres opciones:
   - (a) **Calendly u otro SaaS** (controla cupos; dependencia y costo de terceros).
   - (b) **Formulario propio solo en cliente** que arma el mensaje de WhatsApp (sin control real de cupos).
   - (c) Worker con KV/D1, que **choca con el fuera de alcance**.
   Es una **decisión del Gate 1**.
8. **Gobernanza no versionada.** `.gitignore` excluye `.agents/`, así que reglas, prompts e IPC no quedan en git. Es aceptable por privacidad, pero `SDD.md`, `decisions.md` y `docs/` **sí** deben versionarse (ya quedan fuera del ignore).
9. **Repo público.** `origin` apunta a `github.com/YurakCh/La-Colonia-CIE`. No subir datos bancarios ni material del manual.
10. **Cards huérfanas.** En el canvas hay dos chats Codex sin nombre en la carpeta La-Colonia (`chat-mvb65d24`, `chat-mvb65d3g`). Están sin asignar y no se usaron.

---

## 5. Roadmap recomendado

### Phase 0: Scaffolding (Fast-Track; Core Architect → Executor → Code Auditor)
Objetivo: dejar una base compilable y testeable **sin contenido de negocio**.

| Paso | Entregable | Criterio de aceptación |
|---|---|---|
| P0.1 | `package.json` y Astro (última estable) con `output: 'static'` y TypeScript `strict` | `npm run build` genera `dist/` |
| P0.2 | `src/styles/tokens.css` con los tokens literales de `brand-rules.md` §2–3, más `global.css` (reset y tipografía base) | Cero HEX fuera de `tokens.css` |
| P0.3 | Fuentes self-hosted (Outfit y Montserrat en woff2, `font-display: swap`) | Cero peticiones a `fonts.googleapis.com` |
| P0.4 | `src/layouts/BaseLayout.astro` vacío (`<html lang="es">`, meta base, slot) | `astro check` sin errores |
| P0.5 | Toolchain: `astro check`, Prettier (con plugin de Astro), Vitest (prueba dummy) y Playwright (smoke test de que `/` responde 200) | `npm test` en verde |
| P0.6 | `wrangler.jsonc` en la raíz para Workers Static Assets con `assets.directory: "./dist"` (según el ODR del target) | `wrangler deploy --dry-run` OK |
| P0.7 | Higiene: eliminar `wireframes copy/` y congelar `wireframes/` como referencia de solo lectura (sin borrarlo; sigue sirviendo el preview) | Árbol limpio |
| P0.8 | `.assetsignore` / `.gitignore` actualizados (`dist/`, `.astro/`) | — |

> Serialización: `package.json` y la config global son mutex del GM (un solo pod a la vez).

### Phase 1: Gate 1 Architecture Blueprint (`SDD.md`; requiere firma de Yurak)
El blueprint debe cubrir como mínimo:

1. **Invariantes** (R1–R8 de §1.3) y la nota explícita de que los guardrails D1/R2/WebP del skill global no aplican.
2. **Rutas:** `/`, `/planes`, `/cursos`, `/espacios`, `/danza-aerea`, `/muro-movil`, `/outdoor-store`, `/contacto`, `/reservas`, `/faq`, `/waiver` y `404`.
3. **Modelo de contenido tipado** (Astro Content Collections con Zod): `plans`, `courses`, `promos`, `services` y `site` (teléfono, dirección, horarios y redes como **fuente única**, lo que elimina D1–D4 por diseño).
4. **Inventario de componentes:** `Header`, `MobileNav`, `Footer`, `LemaBand`, `HeroSplit`, `PriceCard`, `PromoCard`, `ServiceCard`, `WhatsAppCTA`, `MapEmbed` (fachada lazy), `Mascot` y `Icon` (set lineal del manual).
5. **Flujo de reservas:** decisión entre (a), (b) y (c) de §4.7, con su diagrama de estados (selección → resumen → datos bancarios → CTA de comprobante por WhatsApp).
6. **SEO local:** JSON-LD `SportsActivityLocation`/`LocalBusiness` (NAP confirmado), `sitemap.xml`, `robots.txt`, OG/Twitter cards y `hreflang` es-EC.
7. **Presupuestos:** LCP < 2.0 s en 4G, CLS < 0.05, JS < 10 KB por página, Lighthouse ≥ 95 en las cuatro categorías.
8. **Accesibilidad:** matriz de contraste de §2.2 como contrato, foco visible y `prefers-reduced-motion` (el hover de las cards rota).
9. **Estrategia de tests:** unitarios (utilidades WhatsApp y formateo de precios), validación de schemas de contenido y E2E de navegación, menú móvil y deep-links de WhatsApp.

### Topología de pods recomendada
- **Un solo pod `dev`: "Core Web"** (Domain Architect con su cadena TDD). El sitio es chico y de un solo dominio. Abrir más pods no cumple ≥ 2 criterios de spawn (todo comparte layout, tokens y `package.json`).
- **Singletons:** `qa-companion` (Gate 3, viewport real) y `docs-agent`.
- **Opcional antes del lanzamiento:** un arquetipo `auditor` (Lighthouse y SEO/GEO) contra el preview, solo lectura.
- **Sin migraciones SQL:** no aplica numeración de migraciones.

---

## 6. Decisiones que necesitan a Yurak (`[HUMAN INPUT REQUIRED]`)
1. **ODR-001: target de despliegue.** Workers Static Assets (recomendado, ya en uso) o Cloudflare Pages (como dice el alcance).
2. **ODR-002: flujo de reservas.** (a) SaaS, (b) formulario cliente → WhatsApp o (c) backend fuera de alcance.
3. **ODR-003: páginas extra.** Oficializar Espacios, Danza aérea, Muro móvil y Outdoor store en el sitemap.
4. **ODR-004: licencia de Noyh Geometric.** ¿Se compra la licencia web o queda Outfit definitivo?
5. **Datos D1–D7** de §3 (pedir al cliente).
6. **Autorización** para eliminar `wireframes copy/` y para que Morphy autorice el spawn del pod Core Web y arranque la Phase 0.
