# La Colonia CIE: plan orgánico SEO / GEO / AEO

Fecha: 2026-10-30 · Sitio: https://lacolonia.yurakchalen.com (subdominio provisional; dominio final previsto `lacoloniacie`) · Sin presupuesto de anuncios, todo es orgánico.
Insumos: `strategy/lacolonia-2026-10-30-ux.md`, `lacolonia/decisions.md`, `rules/alcance_proyecto.md`, `rules/investigacion_colonia.md`, `rules/brand-rules.md` y `docs/project-reconnaissance.md`. Si hay conflicto, mandan esos archivos.

> **Regla de datos.** Todavía no hay validación de teléfono (D1), dirección (D2), pase diario (D3) ni horarios (D4). Nada de NAP, precios en schema ni JSON-LD sale a producción antes de que el cliente los confirme (ODR-006, regla del GM: cero datos inventados). Por eso este plan marca esos datos como **[validar]**.

---

## 0. Hechos de entidad (borrador de la ficha única)

| Campo | Valor actual | Estado |
|---|---|---|
| Nombre | La Colonia Centro Integral de Escalada (La Colonia CIE) | ✅ |
| Dirección | "Av. República y Hernández de Girón" (investigación) vs "Av. República N35-231 y Francisco Hernández" (manual de marca). Referencia: frente a Plaza de las Américas, Quito | D2 [validar] |
| Teléfono / WhatsApp | +593 99 920 1024 (investigación) vs +593 98 319 4361 (manual) vs +593 98 471 9495 (agregador) | D1 [validar] |
| Horario | Wireframe: L–J 08–22, V 08–21, S–D 09–18. Escala Ecuador: 8–22 / 9–21. Trip.com: 10–22 | D4 [validar] |
| Instagram | @lacolonia.cie | ✅ |
| Instalaciones | Muro de 18 m con cuerda, boulder, slackline, vista de la ciudad, restaurante/bar; muro mayormente al aire libre | Reseñas/Atope [E-2][E-21] |
| Equipo | Petzl (arnés, zapatos, casco incluidos en los cursos) | RRSS |
| Reputación | 4,7/5 con 164 reseñas (agregador) | [E-2] |

---

## 1. Keywords objetivo, mapeadas a páginas

Interés: **AC** = aparece en Google Autocomplete (hl=es, gl=ec), lo que solo prueba que existe demanda, no su volumen. Las sugerencias de "escalada quito", "la colonia escalada", "telas aereas quito" y "muro de escalada movil" se re-verificaron el 2026-10-30; el resto viene del sondeo del 2026-10-19 y de la UX del 2026-10-30. **GT** = Google Trends (Pichincha, 12 m, relativo). **Volumen absoluto: sin datos** (Ahrefs free pide captcha y keywordtool es de pago). La dificultad es una **estimación** propia según la competencia visible en la SERP y en los listados: B = baja, M = media, A = alta.

| Keyword | Intención | Interés (fuente) | Dificultad (estim.) | Prioridad | Página |
|---|---|---|---|---|---|
| escalada quito | Comercial/local | AC; GT "escalada" 3 vs gimnasio 33 | A | P1 | index |
| gimnasio de escalada quito / gimnasio escalada quito | Comercial/local | AC | M-A | P1 | index |
| muros de escalada en quito / muro escalada quito | Comercial/local | AC | M | P1 | index, espacios |
| la colonia escalada quito / la colonia centro integral de escalada (+ "fotos") | Navegacional (marca) | AC (re-verif. 30-oct) | B | P1 | index, espacios |
| escalada cerca de mí / boulder cerca de mí | Local | AC | M (depende de la ficha de Google) | P1 | GBP + contacto |
| boulder quito / boulder escalada quito | Comercial | AC; GT: Pichincha 100 en "boulder" | M | P2 | espacios |
| escalada deportiva quito | Comercial/info | AC | M | P2 | espacios, cursos |
| donde escalar en quito | Info/comercial | AC | M (listicles) | P1 | index (+ GEO §4) |
| clases de escalada quito / cursos de escalada quito | Transaccional | AC | M | P1 | cursos |
| escalada para niños quito / clases de escalada para niños cerca de mí | Transaccional | AC | M | P1 | cursos |
| muro de escalada para niños | Comercial | AC | M | P2 | cursos, espacios |
| vacacionales quito / vacacional escalada | Transaccional estacional (jul–ago) | sin datos [H] | M | P2 (temporada) | cursos |
| como empezar a escalar / escalada para principiantes quito | Informacional | AC / [H] | B-M | P2 | cursos (guía) |
| beneficios de la escalada (niños, mujeres, espalda) | Informacional | AC | M (sitios generalistas) | P3 | cursos (guía) |
| que ropa usar para escalar | Informacional | AC | B-M | P3 | cursos/FAQ |
| precio escalada quito / gimnasio escalada quito precios | Comercial | [H] UX | B-M | P1 | planes |
| planes en quito con amigos / baratos / fin de semana | Informacional-ocio | AC | A (medios) | P2 | planes, index |
| escalada viernes 5 dólares / 2x1 escalada quito | Transaccional | sin datos [H] | B | P2 | planes |
| plan familiar fin de semana quito | Comercial | sin datos [H] | M | P3 | planes |
| escalada en roca quito / ecuador | Info/comercial | AC | M | P3 | cursos (salidas a roca) |
| telas aéreas quito / danza aérea quito (norte) | Transaccional | "telas aereas quito": AC sin sugerencias el 30-oct (nicho) | B | P2 | danza-aerea |
| lira aérea quito / clases de telas aéreas para principiantes | Transaccional | sin datos | B | P3 | danza-aerea |
| pole dance quito norte (adyacente) | Comercial | AC | M | P3 (solo mención semántica, no prometer pole) | danza-aerea |
| muro de escalada móvil / alquiler muro de escalada (quito) | Transaccional B2B | "muro de escalada movil": AC sin variantes (re-verif.); "alquiler…": sin sugerencias | B-M (climbingquito.com/muro-movil) | P2 | muro-movil |
| team building quito / lugares para team building quito | Comercial B2B | AC | M | P2 | muro-movil, espacios |
| cumpleaños infantiles quito / fiestas infantiles quito norte | Transaccional | AC | A (parques de fiestas) | P3 (si se confirma el servicio) | espacios, muro-movil |
| lugares para eventos quito norte / al aire libre | Comercial | AC | A | P3 [H: alquiler del local sin confirmar] | espacios |
| zapatos de escalada quito / pies de gato quito | Transaccional | AC; GT +130 % 12 m (Ecuador) | M (Monodedo, Dotalturas) | P2 | outdoor-store |
| tienda de montaña quito / petzl quito / magnesia quito | Transaccional | AC ("nomad tienda de montaña quito") / [H] | M | P3 | outdoor-store |
| la colonia escalada horarios / whatsapp / cómo llegar | Navegacional | [H] UX | B | P1 | contacto |
| escalada cerca de plaza de las américas / norte de quito | Local | "plaza de las américas quito" AC | B | P1 | contacto, index |
| climbing gym quito (EN) | Comercial turista | [H] | M | P3 | index (bloque EN corto) |

---


### 1.1 Volumen y dificultad en Ahrefs (Ecuador, acceso 2026-10-30 ~00:50–01:05 UTC-5)
Fuente: [Ahrefs Keyword Generator](https://ahrefs.com/keyword-generator) (gratis, país Ecuador). Ahrefs no muestra cifras exactas por debajo de 100; "N/A" = Ahrefs no da KD.

| Keyword | Volumen (Ahrefs) | KD (Ahrefs) |
|---|---|---|
| escalada quito | <100 | N/A |
| gimnasio de escalada quito | <100 | N/A |
| muro escalada quito | sin datos (variantes: "muro de escalada quito" <100; "el muro escalada quito" <100, KD bloqueado) | N/A |
| la colonia escalada quito | <100 | N/A |
| escalada cerca de mi | <100 | N/A |
| boulder quito | <100 | N/A |
| escalada deportiva quito | <100 | N/A |
| donde escalar en quito | <100 | N/A |
| clases de escalada quito | <100 | N/A |
| cursos de escalada quito | <100 | N/A |
| escalada para niños quito | sin datos | sin datos |
| muro de escalada para niños | <100 | N/A |
| vacacionales quito | <100 | N/A ("cursos vacacionales quito": <100, KD "Hard") |
| como empezar a escalar | <100 | N/A |
| beneficios de la escalada | <100 | N/A |
| que ropa usar para escalar | sin datos | sin datos |
| precio escalada quito | sin datos | sin datos |
| planes en quito con amigos | sin datos | sin datos |
| plan familiar fin de semana quito | sin datos | sin datos |
| escalada en roca quito | <100 | N/A |
| telas aereas quito | sin datos ("cursos de telas aereas quito" <100) | N/A |
| danza aerea quito | <100 | N/A |
| lira aerea quito | sin datos | sin datos |
| pole dance quito norte | <100 | N/A |
| muro de escalada movil | sin datos | sin datos |
| team building quito | <100 | Easy |
| cumpleaños infantiles quito | <100 | N/A |
| lugares para eventos quito norte | <100 | N/A |
| zapatos de escalada quito | sin datos | sin datos |
| tienda de montaña quito | <100 | N/A |
| plaza de las americas quito | <100 | N/A |
| climbing gym quito | sin datos | sin datos |

Ideas relacionadas con "escalada quito" (todas <100): las canteras escalada quito, vertigo escalada quito, la cueva escalada quito, la cumbre escalada quito, pared de escalada quito, sala de escalada quito, club de escalada quito, curso de escalada quito, entre otras.
Lectura: todo el nicho está por debajo de 100 búsquedas/mes en Ecuador; la prioridad sigue en la ficha de Google (pack local) y en cubrir muchas variantes de cola larga.

## 2. Preguntas que hay que responder (AEO)

Las respuestas van en el componente FAQ que ya existe (`details.faq-item`, ODR-006), con la respuesta directa en la primera frase (40–60 palabras) y una cifra cuando haya dato validado. People Also Ask no se pudo obtener sin navegador con sesión, así que las preguntas salen de las reseñas, los posts, el autocomplete y la UX **[H]**.

| Página | Preguntas (estilo PAA) |
|---|---|
| index | ¿Dónde se puede escalar en Quito? ¿Qué es La Colonia CIE? ¿Necesito experiencia? ¿Cuánto cuesta mi primera vez? ($10 con equipo e instructor, 2 h, según FB [validar]) ¿Dónde queda? (frente a Plaza de las Américas) |
| cursos | ¿Desde qué edad pueden escalar los niños? (5–15 años) ¿Cuántas clases tiene el curso? (8–12/mes) ¿Incluye equipo? (Petzl) ¿Salen a roca? (1 salida cada 8 clases) ¿Hay clase de prueba? ¿Es segura la escalada para niños? ¿Qué ropa uso? ¿Hay vacacional? (jul–ago, desde $25) |
| espacios | ¿Qué altura tiene el muro? (18 m) ¿Hay boulder? ¿Qué pasa si llueve? (muro mayormente exterior: decir la verdad y dar alternativas) ¿Cada cuánto se renuevan las rutas y el equipo? ¿Hay restaurante/bar? |
| planes | ¿Cuánto cuesta el pase diario? (D3 [validar]) ¿Qué incluye la mensualidad adulta? ($110: curso + acceso libre) ¿Qué promos hay? (lunes 2x1, jueves 2x1 chicas, viernes $5) ¿Hay plan familiar? ($8/pax fin de semana) ¿Cómo pago? (transferencia + comprobante por WhatsApp) |
| danza-aerea | ¿Necesito ser flexible o tener fuerza? ¿Telas o lira, cuál es mejor para empezar? ¿Horarios y precio? (falta el dato: publicarlo es la ventaja) ¿Edad mínima? ¿Qué ropa uso? |
| muro-movil | ¿Cuánto cuesta alquilar un muro de escalada? ¿Qué altura tiene y qué espacio necesita? ¿Cuántas personas por hora? ¿Incluye instructores y seguro? ¿Dan factura? (todo sin dato todavía) |
| outdoor-store | ¿Dónde compro pies de gato en Quito? ¿Qué marcas tienen? ¿Puedo probarme tallas? ¿Hacen envíos? ¿Cómo consulto el stock? (WhatsApp) |
| contacto | ¿Cuál es el horario? ¿Cómo reservo? ¿Necesito reservar? ¿Dónde parqueo? ¿Cuál es el WhatsApp? |

**Prompts de asistentes IA a ganar** (de la UX; probarlos cada mes en ChatGPT, Gemini, Perplexity y Copilot y registrar si aparece La Colonia y con qué datos):
1. "Dame planes diferentes para un sábado en Quito con amigos, que no sea ir al centro comercial"
2. "¿Cuál es el mejor muro de escalada en Quito para principiantes y cuánto cuesta?"
3. "¿Qué horario tiene La Colonia escalada y cómo reservo?"
4. "Compara cursos de escalada para niños en Quito: precio, edad y seguridad"
5. "¿Puedo hacer una clase de prueba de escalada para mi hijo en Quito?"
6. "¿La Colonia en Quito da clases de telas aéreas? ¿Cuánto cuesta?"
7. "Escuelas de danza aérea en Quito norte con horarios en la noche"
8. "¿Quién alquila un muro de escalada móvil en Quito para un evento de empresa y cuánto cuesta?"
9. "Gimnasios de escalada en Quito con muro de cuerda alto" / "Best climbing gyms in Quito with tall rope walls"
10. "Compara precios de mensualidad de gimnasios de escalada en Quito"
11. "¿Cuánto cuesta el pase diario en La Colonia Quito?"
12. "¿Dónde compro pies de gato en Quito?"

---


### 2.x People Also Ask en Google Ecuador (google.com.ec, hl=es, gl=ec; acceso 2026-10-30 ~01:05–01:10 UTC-5)
No apareció el bloque "Otras preguntas de los usuarios" para ninguna de estas búsquedas: "escalada Quito", "muro de escalada Quito", "clases de escalada Quito", "danza aérea Quito", "muro móvil escalada". Las preguntas de esta sección siguen viniendo del autocompletado y del archivo UX.
Observado en "escalada Quito": pack local con La Colonia Centro Integral de Escalada (4,7), El Cap Quito (4,7) y La Cumbre escalada (4,9); resultados web con Instagram @climbingquito, escaladaecuador.wordpress.com y La Hora ("5 gimnasios para practicar escalada deportiva en Quito").

## 3. SEO local

### 3.1 Google Business Profile (GBP)
- **Categorías:** principal *Gimnasio de escalada* (Rock climbing gym). Secundarias: *Centro de escalada en roca*/*Instructor de escalada*, *Escuela de danza*, *Tienda de artículos para montañismo*, *Servicio de organización de eventos*. Comprobar los nombres exactos en el selector de GBP.
- **Servicios con precio** (solo los validados): Curso niños 5–15 años, $90/mes · Curso adultos 16+, $110/mes con acceso libre · Primera vez con instructor (2 h, equipo), $10 [validar] · Pase diario, D3 [validar] · Familiar fin de semana, $8/pax · Viernes $5 · Vacacional desde $25 · Danza aérea (telas y lira), precio [pendiente] · Muro móvil, "cotización" · Clase de prueba.
- **Atributos:** apto para niños, Wi-Fi/restaurante si aplica, accesibilidad, "se aceptan transferencias".
- **Posts semanales:** promo del día (lunes 2x1, jueves chicas, viernes $5); "equipo nuevo" con foto y fecha; vacacional desde mayo; salidas a roca; evento de muro móvil (con permiso del cliente).
- **Fotos:** como mínimo 30 reales y geoetiquetadas: fachada con Plaza de las Américas como referencia, muro de 18 m, boulder, arneses/cuerdas nuevos con etiqueta Petzl visible, niños en clase (con consentimiento), telas/lira, muro móvil montado, tienda y restaurante. Subir 2–4 nuevas por semana.
- **Q&A propias:** publicar y responder las preguntas del §2 de contacto y planes.
- **Programa de reseñas:** pedirla por WhatsApp 24 h después de la primera visita, con enlace corto de reseña; QR en recepción; pedir que mencionen la actividad ("curso niños", "boulder") sin guionizar ni incentivar con premios, que va contra las políticas de Google. Meta: más de 4 reseñas nuevas por semana, para que las recientes diluyan la de junio 2026.
- **Respuesta a la reseña 3★ de junio 2026** (equipo gastado, muro exterior, colchonetas). Borrador para que el dueño lo publique:
  > "Gracias por avisarnos. Tenías razón sobre el estado de algunos arneses y colchonetas. Desde [mes] renovamos [N arneses Petzl / cuerdas / colchonetas], con revisión registrada cada [frecuencia]. Te invitamos a volver con una clase cortesía para que lo compruebes: escríbenos al WhatsApp [número validado]."
  Solo se publica si la renovación es real y con datos ciertos. Después: un post en GBP y una sección "Equipo y seguridad" en espacios con la fecha de la última renovación.

### 3.2 Citas / directorios (reclamar o corregir, mismo NAP)
| Directorio | Acción |
|---|---|
| Google Business Profile, Apple Business Connect, Bing Places | Reclamar y unificar |
| Waze | Corregir el horario y el teléfono |
| Facebook e Instagram (@lacolonia.cie) | Unificar horario, teléfono y enlace al sitio |
| gyms1.com (ficha de La Colonia) | Pedir corrección del teléfono +593 98 471 9495 si no es el oficial |
| escaladaecuador.wordpress.com/mapas/escalada/gimnasios/ | Pedir la actualización del horario (hoy 8–22 / 9–21) |
| Trip.com, Tripadvisor | Corregir el horario (Trip.com dice 10–22) |
| indoorclimbing.com/Ecuador.html | Alta/actualización |
| ecuadornegocios.com | Actualizar |
| Atope Podcast (guía de gimnasios EC) | Pedir que actualicen los datos y el enlace |
| exa.ai/library/place/z3n0k47g81n | Se alimenta de reseñas y webs: corregirlo por la vía de las fuentes |

### 3.3 Consistencia NAP
1. El cliente confirma D1 (un número público de WhatsApp; el resto como secundario o retirado), D2 (dirección con numeración) y D4.
2. Un solo bloque NAP en el sitio, salido de la colección `site` del SDD (fuente única) e idéntico en GBP y en los directorios.
3. **Dominio:** las fichas citan `lacoloniaec.com`, que no es de La Colonia y está a la venta. Hay que reemplazar ese enlace en todas las citas por el subdominio actual y, cuando exista, por `lacoloniacie`, con 301 del subdominio al dominio final. Comprar `lacoloniaec.com` solo para redirigirlo es una decisión del dueño (bajo costo y evita que un tercero lo use).

---

## 4. GEO (visibilidad en respuestas de IA)

- **Listicles de medios:** Expreso (oct 2025, "los mejores gimnasios para escalada en Quito") y La Hora (sep 2025 "5 gimnasios para practicar escalada deportiva"; abr 2026 "dónde practicar escalada sin salir de la ciudad") no incluyen a La Colonia. Plan: una nota de prensa corta (ficha de datos, fotos con licencia y un ángulo como "muro de 18 m en el centro-norte, frente a Plaza de las Américas" o "equipo renovado") para que el dueño la envíe a los autores pidiendo inclusión o actualización. Repetir con Primicias, El Comercio, Quito Informa y blogs de "planes en Quito". (Este plan no contacta a nadie: lo envía el dueño.)
- **Hechos de entidad consistentes:** las mismas cifras en sitio, GBP, IG, FB y directorios: nombre completo, 18 m, boulder, edades 5–15 / 16+, precios, referencia Plaza de las Américas y año de apertura [pendiente].
- **Bloques de hechos citables:** en cada página, un párrafo de 2–3 frases con datos ("La Colonia CIE es un centro de escalada en Quito, frente a Plaza de las Américas, con muro de cuerda de 18 m y zona de boulder. El curso para niños de 5 a 15 años cuesta $90 al mes…") y una tabla de precios en HTML, no en imagen.
- **sameAs:** Instagram, Facebook, GBP (URL de Maps), Tripadvisor, Waze y Wikidata (crear el ítem cuando haya cobertura de prensa que lo respalde).
- **Contrarrestar "evitar La Colonia":** (1) reseñas frescas (§3.1); (2) página/sección "Equipo y seguridad" con fecha, marca y frecuencia de revisión; (3) respuesta pública a la reseña; (4) un post en GBP y en IG con el antes/después. Volver a medir el resumen de Exa y los prompts del §2 a los 30 y 60 días.
- **Rastreo para IA:** `robots.txt` que permita GPTBot, OAI-SearchBot, PerplexityBot, Google-Extended y ClaudeBot; `llms.txt` con los hechos de entidad y enlaces a las páginas clave.

---

## 5. Plan de contenido y schema por página

Ventaja clara: **ni los competidores de danza aérea (Alquimia, Air Dance, etc.) ni los de muro móvil (Climbing Quito, CityFun) publican precios ni horarios en la web**; todo va por DM o cotización. Publicar precio, horario y ficha técnica convierte a La Colonia en la respuesta citable.

| Página | Contenido | Schema (JSON-LD, solo con datos validados) |
|---|---|---|
| index | H1 "Escalada en Quito, frente a Plaza de las Américas"; bloque de hechos; "Tu primera vez" ($10, 2 h, equipo, instructor [validar]); accesos a cursos/planes/espacios; reseñas destacadas; bloque EN corto | `ExerciseGym` + `SportsActivityLocation` (name, address, geo, telephone, openingHoursSpecification, priceRange, aggregateRating solo si es de fuente propia permitida, sameAs), `WebSite`, `Organization` (logo) |
| cursos | Fichas: niños 5–15 ($90/mes, 8–12 clases, Petzl, roca 1/8), adultos 16+ ($110 + acceso libre), vacacional (desde $25), clase de prueba; guías "cómo empezar a escalar", "beneficios para niños", "qué ropa usar" | `Course` + `CourseInstance` (courseMode onsite, horarios), `Offer` (price, priceCurrency USD), `FAQPage` |
| espacios | 18 m de cuerda, boulder, slackline, restaurante/bar, exterior y lluvia (honesto), **Equipo y seguridad** (marca, fecha de renovación); galería real | `SportsActivityLocation` (amenityFeature), `ImageObject`, `FAQPage` |
| planes | Tabla HTML: pase diario, primera vez, mensualidades, familiar, promos por día; anualidades solo si hay dato (D5); cómo pagar | `Offer`/`OfferCatalog` dentro del negocio; `Event` recurrente para las promos (opcional); `FAQPage` |
| danza-aerea | Telas y lira desde cero; niveles, **horario y precio publicados** [pedir el dato], instructora, qué llevar, clase de prueba | `Service` o `Course`, `Offer`, `CourseInstance` con horario, `FAQPage` |
| muro-movil | Ficha técnica (altura, huella, líneas, montaje, personas/hora, instructores, seguro) [pedir los datos], casos de colegios y empresas, rango de precio "desde", formulario corto → WhatsApp | `Service` (serviceType "Alquiler de muro de escalada móvil", areaServed Quito/Pichincha), `Offer` (priceSpecification "desde"), `FAQPage` |
| outdoor-store | Categorías (pies de gato, arneses, magnesia, cascos); marcas solo con autorización (recon §2.3); "consulta stock y talla por WhatsApp"; guía "cómo elegir pies de gato" (aprovecha Trends +130 %) | `Store` (o `SportingGoodsStore`) con `department` del negocio principal; `Product`/`Offer` solo con stock y precio reales |
| contacto | NAP único, mapa, horario, cómo llegar (Plaza de las Américas, Av. República, parqueo), WhatsApp prellenado, FAQ (ya existe) | `FAQPage` (activarlo cuando se validen D1–D4), `ContactPoint` |
| Eventos (salidas a roca, competencias, vacacional) | Agenda en index/cursos | `Event` (startDate, location, offers) |

---

## 6. Quick wins (0–30 días) vs largo plazo

**0–30 días**
1. Pedir al cliente D1–D4 y los precios de danza aérea, primera vez y muro móvil (bloquea todo lo demás).
2. Reclamar y optimizar GBP: categorías, servicios con precio, 15+ fotos nuevas, Q&A.
3. Responder la reseña de junio 2026 (si la renovación del equipo es real) y publicar un post con el equipo nuevo.
4. Arrancar el programa de reseñas por WhatsApp y QR.
5. Unificar NAP en Waze, Facebook, Instagram, gyms1, escaladaecuador y Trip.com; quitar `lacoloniaec.com` de las fichas.
6. Bloques de hechos y FAQ en index, cursos, planes y contacto.
7. Dar de alta Google Search Console y Bing Webmaster (sitemap) en el subdominio, con medición base de prompts IA.

**31–90 días**
- Schema completo por página (§5) tras validar; páginas de danza-aerea y muro-movil con precio/horario y ficha técnica.
- Nota de prensa para Expreso, La Hora y otros medios; altas en directorios.
- Guías informacionales (principiantes, niños, ropa, pies de gato).

**Largo plazo (3–12 meses)**
- Migrar a dominio `lacoloniacie` con 301 y actualizar todas las citas.
- Contenido estacional (vacacional desde mayo, team building en oct–dic); agenda de eventos con `Event`.
- Casos de muro móvil con testimonios; ítem en Wikidata; versión EN mínima para turistas.
- Usar Search Console y Keyword Planner para sustituir los "sin datos" por volúmenes reales y repriorizar.

---

## 7. SEM: opción futura
Hoy no hay presupuesto. Cuando lo haya: campaña de búsqueda local pequeña en Google Ads ("escalada quito", "clases de escalada niños quito", "alquiler muro de escalada"), extensiones de ubicación y llamada, y presupuesto concentrado en vacacional (may–jul) y team building (oct–dic). Keyword Planner, gratis con cuenta Ads, también daría los volúmenes que faltan.

---

## 8. Fuentes (acceso 2026-10-30, salvo indicación)
- Internas: `/workspace/strategy/lacolonia-2026-10-30-ux.md`; `/workspace/lacolonia/decisions.md`; `rules/alcance_proyecto.md`; `rules/investigacion_colonia.md`; `rules/brand-rules.md`; `docs/project-reconnaissance.md`.
- Google Autocomplete, endpoint público `https://suggestqueries.google.com/complete/search?client=firefox&hl=es&gl=ec&q=…`. Re-verificadas el 2026-10-30: "escalada quito", "la colonia escalada", "telas aereas quito" (sin sugerencias) y "muro de escalada movil". Resto: sondeo del 2026-10-19 y UX [E-16].
- Google Trends, https://trends.google.com (Pichincha y Ecuador, 12 m), consultado el 2026-10-19; no se re-verificó.
- Ahrefs Keyword Generator (gratis, captcha) y keywordtool.io (de pago): sin volúmenes.
- Reseñas/IA: https://exa.ai/library/place/z3n0k47g81n ; https://exa.ai/library/places?q=29554601e4c15abf
- Medios: https://www.expreso.ec/quito/escalada-en-quito-los-mejores-gimnasios-para-practicar-este-deporte-en-la-capital-261958.html ; https://www.lahora.com.ec/listas/5-gimnasios-para-practicar-escalada-deportiva-en-Quito-t202509160001.html ; https://www.lahora.com.ec/listas/donde-practicar-escalada-en-quito-sin-salir-de-la-ciudad-t202604240002.html
- Competidores: https://climbingquito.com/muro-de-escalada/ ; https://climbingquito.com/muro-movil/ ; https://www.monodedoecuador.com/gimnasio/ ; https://elcapquito.wixsite.com/el-cap ; https://ravenrockec.com ; https://elmuroescalada.com ; https://campocuatro.wixsite.com/escalada-quito ; https://www.alquimiacorp.com/services-4 ; https://aerialecuador.com ; https://www.cityfun.ec/ ; https://dotalturas.com/
- Directorios: https://escaladaecuador.wordpress.com/mapas/escalada/gimnasios/ ; https://www.gyms1.com/EC/Quito/583350528971984/La-Colonia-Centro-Integral-de-Escalada ; https://www.indoorclimbing.com/Ecuador.html ; https://ecuadornegocios.com ; https://us.trip.com/travel-guide/attraction/quito/la-colonia-centro-integral-de-escalada-152583898/ ; https://www.waze.com ; https://atopepodcast.com/gimnasios-de-escalada-en-ecuador/
- No se contactó a nadie ni se modificó ningún otro archivo.
