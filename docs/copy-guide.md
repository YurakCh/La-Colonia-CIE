# La Colonia CIE: guía de voz y auditoría de textos (brief para Morphy)

Fecha: 2026-10-30 · Alcance: `wireframes/*.html` (los 8 archivos del box, idénticos a lo que sirve hoy `lacolonia.yurakchalen.com`, verificado con curl el 2026-10-30 ~01:30 UTC-5).
Fuentes: `rules/brand-rules.md` (BR), `rules/investigacion_colonia.md` (INV), `rules/alcance_proyecto.md` (ALC), `decisions.md` (DEC), `docs/project-reconnaissance.md` (REC), `/workspace/strategy/lacolonia-2026-10-30-seo.md` (SEO). No se modificó ningún archivo fuente.

> **Hallazgo previo importante.** En los wireframes actuales **no hay voseo** (`vos`, `tenés`, `escalá`, `querés`, `sumate`) ni `che`, `re`, `laburo`, `copado` u `onda`. Tampoco aparece `soga`. Todo el texto ya está en **tú**. Los argentinismos que Yurak vio podrían estar en otra versión: `wireframes copy/` (legado, en su PC y en GitHub según REC l.96–98 y DEC ODR-005), en textos de otro agente o en conversaciones. **[validar con Yurak dónde los vio]**. Lo que sí hay son coloquialismos ajenos a Quito, jerga de España o Colombia, anglicismos, promesas de seguridad peligrosas y vocabulario de escalada inconsistente (ver §3 y §4). Morphy debe aplicar igual la lista prohibida de §3 a todo texto nuevo.

> **✅ RESPUESTAS CONFIRMADAS POR YURAK (2026-10-30). Prevalecen sobre cualquier 🟡/[validar] de abajo.**
> - Solo español de Ecuador (es-EC). **Sin bloque en inglés.**
> - WhatsApp/teléfono oficial: **+593 99 920 1024** (D1 resuelto).
> - Dirección: **Av. República N35-231 y Francisco Hernández, frente a Plaza de las Américas, Quito** (D2 resuelto).
> - Horarios: se mantienen L–J 08:00–22:00, V 08:00–21:00, S–D 09:00–18:00, **pendientes de confirmación del cliente** (D4 abierto; no van a schema hasta confirmarse).
> - Glosario: **magnesio** (nunca "magnesia"), **cuerda** (nunca "soga"), **pies de gato**. El gimnasio **SÍ tiene autoaseguro**. El pase diario incluye casi todo, **incluido el muro de cuerda** (alcance exacto y precio D3 siguen abiertos).
> - Eliminar: "parchar", "finde", "somos la bomba", "brutal", "Mega Bonus", "/pax", "Cero riesgos", "Completamente seguro" (y toda promesa absoluta de seguridad).
> - Tono: enérgico, lúdico, irreverente, comunidad (colonia de hormigas). Único eslogan confirmado: **VIVE / RESPIRA / ESCALA / REPITE**.
> - Bloque "Equipo y seguridad" (espacios): se muestra SOLO con marcas reales + fecha de última renovación + frecuencia de inspección; si falta algo, se omite (nunca marcador).
> - Datos desconocidos (precios/horario de danza aérea, ficha y precio del muro móvil, precio del pase diario, acceso libre niños, detalles de promos): campos tipados en `src/data/business.ts`; si falta el valor, no se renderiza ni entra al schema.
> - Ver SDD: `sdd/sdd.md`.

---

## 1. Voz y tono

**Base de la marca (citada).** El manual oficial (.ai) **no trae guía de tono verbal**: sus textos son lorem ipsum. El **único activo verbal confirmado es el lema VIVE / RESPIRA / ESCALA / REPITE**. Las categorías de iconos (Outdoor store, Restaurant, Promociones, Consejos, Construcción, Horarios, Ecología, Comunidad, Paisajes, Clases, Consultoría) sirven como vocabulario de secciones. Las frases de abajo describen el tono *visual* (BR) o son inferencias del equipo, y se aplican a la voz como **propuesta a validar**:
- "La identidad gira en torno a la **colonia** (hormiga): comunidad, trabajo en equipo, persistencia y escalada. El tono visual es **enérgico, lúdico e irreverente**, no corporativo ni deportivo-premium frío." (BR l.10)
- "Comunidad: la hormiga (símbolo + mascota) representa al colectivo, no a un atleta heroico aislado." (BR l.13)
- "Humor: la mascota es cartoon, un poco despeinada, con parches y actitud" (BR l.15). Lema: **VIVE / RESPIRA / ESCALA / REPITE** (BR l.6), en imperativo de **tú**.
- WhatsApp "para mantener cercanía con el cliente" (INV l.8); "contacto humano (WhatsApp) para confirmar pagos y generar comunidad" (ALC l.6) y "el trato humano indispensable en el rubro" (ALC l.32).
- Tono "centrado en la comunidad (la hormiga y la colonia), sin aire corporativo" (REC l.32).

**Reglas para Morphy**
1. **Español de Ecuador (Quito), tratamiento de tú.** Lo respaldan el lema en imperativo de tú (BR l.6) y todo el texto existente. Nada de voseo ni de *vosotros*. Para hablar al grupo se usa **ustedes** ("vengan", "escalen").
2. **Nosotros = la colonia.** Hablamos como colectivo: "en la colonia", "la colonia te espera", "subimos juntos". La metáfora de la hormiga se aplica con medida, como mucho una vez por sección: trabajo en equipo, constancia, cargar más que tu peso, volver al muro.
3. **Enérgico y lúdico, sin gritar.** Frases cortas y verbos de acción. Como máximo un "¡…!" por bloque. Humor de autoironía ("el primerizo tembloroso" funciona) y nunca a costa del cliente.
4. **Irreverente pero confiable.** Con los datos (precios, edades, seguridad) se habla claro y sin chiste. La irreverencia va en titulares y microcopy, no en condiciones ni pagos.
5. **Nada corporativo:** fuera "líder indiscutible", "soluciones", "experiencia premium", "estándar de oro".
6. **Local y concreto:** nombrar Quito, la Av. República y "frente a Plaza de las Américas" (SEO §0, l.15). Usar dólares con "$" (Ecuador usa USD).
7. **Respuesta directa primero (AEO):** en las FAQ, la primera frase responde con 40–60 palabras y una cifra validada (SEO l.110).
8. **Datos:** teléfono y dirección ya confirmados (ver bloque ✅); horarios publicados como pendientes. Prohibido publicar precio del pase diario, anualidades o datos bancarios sin validar (DEC §4, D1–D7). Mientras tanto, se deja el marcador **[validar]**.

**Ejemplos de dirección (no es copy final):** "Sube con la colonia" · "Aquí nadie escala solo" · "Cae, respira, repite" · "Tu primera ruta te está esperando".

---

## 2. Glosario de escalada

Leyenda: ✅ = confirmado en fuentes del proyecto · 🟡 = propuesta mía, validar con el cliente · ⚠️ = indicación de Yurak (relato del cliente vía Yurak, no hay cita escrita del cliente).

| Usar | Evitar | Estado | Nota / fuente |
|---|---|---|---|
| **cuerda** | soga | ⚠️ + ✅ | Yurak: el cliente dice "cuerda", no "soga". SEO l.19/l.200: "muro de 18 m con cuerda". **El sitio hoy no menciona la cuerda ni el muro de 18 m**: es el mayor diferencial y hay que sumarlo. |
| **muro** (de cuerda / de boulder) | pared (en titulares), rocódromo (España) | ✅ muro | INV l.24 "Muro Móvil", SEO "muro de escalada quito". "Pared" solo como variación ocasional. "Rocódromo" no se usa en EC 🟡 |
| **arnés / arneses** | — | ✅ | INV l.10 |
| **casco** | — | ✅ | INV l.10 |
| **pies de gato** (zapatos de escalada) | "zapatos" a secas en fichas técnicas, "gatos", "pies de gatos" | ✅ pies de gato (espacios, outdoor-store, SEO l.58). INV dice "zapatos" para el equipo del curso | Primera mención: "pies de gato (zapatos de escalada)". Validar qué dice el cliente para el equipo incluido 🟡 |
| **magnesio** | magnesia, tiza, chalk | ✅ (Yurak 2026-10-30) | Reemplazar toda "magnesia" de wireframes y SEO. |
| **boulder** (zona de boulder) | búlder, bloque (España) | ✅ | Espacios, SEO l.36 |
| **top rope** / escalada con cuerda desde arriba | "top-rope" sin explicar | 🟡 | No aparece en ninguna fuente. Validar si lo ofrecen y cómo lo llaman. |
| **autoaseguro** | "auto-belay" sin traducir | ✅ (Yurak 2026-10-30) | El gimnasio lo tiene; puede mencionarse. |
| **asegurar / asegurador** | "dar seguro", "belay" | 🟡 | Sin fuente |
| **ruta(s)** | vía (España) | ✅ ruta (espacios, index) | |
| **roca natural / salida a roca / excursión a roca** | "outdoor" en el cuerpo del texto | ✅ | INV l.10–11 |
| **cintas express / cintas** | quickdraws | ✅ outdoor-store | |
| **mosquetones** | carabinas | ✅ outdoor-store | |
| **colchonetas** | crash pad (salvo en la tienda) | ✅ espacios, SEO l.127 | |
| **campus board, placas, desplomes, techos** | — | ✅ espacios | Jerga válida |
| **esparadrapo** | tape, cinta adhesiva | ✅ outdoor-store | Común en EC |
| **slackline** | — | ✅ SEO l.19 | No figura en el sitio: validar y agregar |
| **telas, lira** (danza aérea) | aerial silks, aro | ✅ INV l.22 | |
| **equipo Petzl** | "equipazo" (ok solo en titular) | ✅ INV l.10 | |
| **pase diario / escalada libre / clase de prueba / mensualidad / cupo** | free pass, day pass, "pase gratis" | ✅ | DEC ODR-006: el "pase gratis" se reemplazó por "clase de prueba" (no hay fuente) |

---

## 3. Palabras y fórmulas prohibidas

**A. Rioplatenses (Argentina/Uruguay): prohibidas en todo el sitio.** No aparecen en los wireframes actuales (0 casos), pero Yurak los detectó en algún texto del proyecto.
- Voseo en cualquier forma: vos, tenés, querés, podés, sos, escalá, vení/venite, sumate, anotate, reservá, mirá, probá.
- che, re (re bueno), laburo/laburar, copado, buena onda / "buenísimo onda", posta, bárbaro, piola, genial (en exceso), chabón, pibe/piba, boludo, quilombo, al toque, mina, bondi, finde.

**B. Encontradas en el sitio actual que no son de Quito o no van con la marca (8 casos):**
| Término | Dónde | Motivo |
|---|---|---|
| "finde" | index l.99 | Rioplatense/España. En Quito: "fin de semana" (o "fin de semana" abreviado en diseño, nunca "finde"). |
| "parchar" (x2) | index l.76, l.111 | Colombianismo. En Ecuador se entiende, pero en Quito suena prestado. **Preguntar al cliente** si lo usa en redes 🟡. Alternativa: "compartir", "hacer panas", "pasarla bien". |
| "somos la bomba" | index l.68 | Muletilla genérica y anticuada. |
| "Comunidad brutal" | index l.75 | "Brutal" como elogio es de España. |
| "Mega Bonus" (x2) | cursos l.61, l.79 | Anglicismo de venta agresiva. |
| "/pax" | planes l.83 | Jerga de agencia de viajes: "por persona". |
| "Cero riesgos, 100% confianza" / "Tu tranquilidad está garantizada" | cursos l.57, l.75; muro-movil l.55 "Completamente seguro" | **Promesa legal peligrosa** en un deporte de riesgo (ALC l.36 pide waiver). Hablar de equipo certificado, instructores y protocolos, sin garantizar riesgo cero. |
| "estándar mundial de oro", "líder indiscutible mundial" | cursos l.57, l.75 | Tono corporativo y afirmación no verificable sobre un tercero (Petzl). |

**C. Genéricas a evitar:** experiencia única/inolvidable, de primer nivel, soluciones, premium, top, "¡No te lo pierdas!", "Lorem ipsum", "desafiar la gravedad" (repetida en 3 páginas: usarla una sola vez como mucho), exceso de "¡!" y de MAYÚSCULAS fuera del lema, "chicas" como único eje del jueves sin confirmar la redacción del cliente 🟡.

---

## 4. Auditoría por página

Formato: texto actual (archivo, línea aproximada del texto sin etiquetas) → problema → dirección de reescritura → keyword o pregunta del SEO. Los datos sin validar quedan como **[validar]**.

### Global (header/footer, todas las páginas)
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "Av. República y Hernández de Girón, Quito, Ecuador." | D2 en conflicto con BR l.129 ("Av. República N 35-231 y Francisco Hernandez") | Bloque NAP único + "frente a Plaza de las Américas"; dirección **[validar]** | "escalada cerca de plaza de las américas" |
| "Escríbenos: +593 99 920 1024" | D1 en conflicto con BR l.128 (+593 98 319 4361) y el agregador | Número **[validar]**, centralizado | "la colonia escalada whatsapp" |
| "Escalada de verdad, comunidad de verdad." | Correcto de tono, genérico | Opcional: tagline con la colonia ("Aquí nadie escala solo") 🟡 | — |
| "Diseñado para ti por Yurak Chalen" | Crédito de agencia con tono de cliente | Pasar a "Sitio: Yurak Chalen" o similar | — |

### index
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| H1 "Escala, juega, conecta." | No dice qué es ni dónde; sin keyword | H1 con lugar: "Escalada en Quito, frente a Plaza de las Américas" + subtítulo lúdico de colonia | escalada quito, gimnasio de escalada quito (P1) |
| "El centro de escalada y boulder con más vibra de Quito. Ven a desafiar la gravedad con nosotros." | Superlativo vacío; no menciona el muro de cuerda de 18 m | Bloque de hechos: muro de **cuerda** de 18 m, boulder, comunidad, equipo Petzl | ¿Qué es La Colonia CIE? ¿Dónde se puede escalar en Quito? |
| "¿Por qué somos la bomba?" | Muletilla (§3B) | "¿Por qué la colonia?" / "Lo que nos hace colonia" | — |
| "Comunidad brutal" / "vienes a sudar, vienes a parchar, comer parrillada los lunes" | "brutal" y "parchar" (§3B) | Comunidad en clave de hormiga; parrillada de los lunes ✅ (INV l.17) | planes en quito con amigos |
| "Equipazo Petzl … te prestamos todo el equipo Petzl" | Solo aplica a cursos (INV l.10); el pase diario no está claro (FAQ contacto) | Precisar "en cursos"; para el pase diario, equipo **[validar]** | ¿Necesito experiencia? |
| "Pase Diario Libre … Ven cuando quieras, quédate el tiempo que quieras." | Precio D3 sin validar (~$7–7,50, INV l.15) y horario D4 sin validar | Mantener sin precio o "$[validar]" | ¿Cuánto cuesta mi primera vez? ($10, 2 h [validar]) |
| "Empieza el finde con energía. … premio sorpresa" | "finde" (§3B); INV dice "reto premio", no "sorpresa" | "Arranca el fin de semana…"; reto con premio | escalada viernes 5 dólares |
| "Ven a escalar, a parchar y a repetir." | "parchar" | Eco del lema: "Vive, respira, escala, repite" | — |
| alt "Escaladora en roca" | Si es foto de referencia, no es del gimnasio (INV l.29) | Alt descriptivo real cuando llegue la foto | — |
| (falta) | Sin FAQ ni "Tu primera vez" | Agregar sección "Tu primera vez" y FAQ | SEO §5 index |

### planes
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "¡Reserva rápido y fácil por WhatsApp!" | Genérico | Explicar el flujo: cupo → transferencia → comprobante por WhatsApp (ALC l.30–32) | ¿Cómo pago? |
| "Lunes 2x1 ¡Con parrillada incluida! Paga uno, escalan dos todo el día." | INV dice "2x1 (con parrillada)": no consta que esté "incluida" ni que sea "todo el día" | Lunes 2x1 con parrillada; alcance **[validar]** | 2x1 escalada quito |
| "Jueves 2x1 Chicas: Día de pura energía femenina. Ven con tu amiga y pagan la mitad." | Cliché; "pagan la mitad" es otra forma de decir 2x1 | Directo y respetuoso; nombre de la promo como lo llama el cliente 🟡 | 2x1 escalada quito |
| "Viernes a $5 … ¡Incluye reto premio!" | OK (INV l.17) | Mantener; "Me apunto" vale (también en EC) | escalada viernes 5 dólares |
| "Acceso total a las instalaciones de boulder por todo el día." | ¿Solo boulder? ¿Incluye el muro de cuerda? Precio D3 | **[validar]** qué incluye y el precio | ¿Cuánto cuesta el pase diario? |
| "$8.00 /pax … 2 horas de escalada guiada + equipo. 10% descuento si vienen 4 o más." | "/pax"; INV l.16 dice "descuento extra para 4 personas", sin 10% ni "guiada" | "$8 por persona"; descuento **[validar]** | plan familiar fin de semana quito |
| (falta) | Mensualidad adulta, vacacional y tabla HTML | Tabla: $110 adultos con acceso libre, $90 niños, vacacional desde $25 (INV); anualidades D5 **[validar]** | precio escalada quito; ¿Qué incluye la mensualidad adulta? |

### cursos
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| H1 "Sube de nivel" | Sin keyword | "Clases de escalada en Quito para niños y adultos" + subtítulo de colonia | clases/cursos de escalada quito (P1) |
| "guiados por profesionales con equipo de primera incluido" | "de primera" es genérico | Petzl: arnés, pies de gato (zapatos), casco | ¿Incluye equipo? |
| "¿Por qué confiamos en Petzl? … estándar mundial de oro … Cero riesgos, 100% confianza." | Promesa legal y tono corporativo (§3B) | Equipo certificado, revisión periódica [validar frecuencia], instructores | ¿Es segura la escalada para niños? |
| "líder indiscutible mundial … Tu tranquilidad está garantizada." | Igual | Igual | — |
| "Mega Bonus: Acceso libre ilimitado…" | Anglicismo. Además figura en el curso de **niños**, y INV l.11 solo lo da para adultos | Quitarlo del curso de niños **[validar]**; en adultos: "Además: acceso libre todo el mes fuera de clase" | ¿Qué incluye la mensualidad adulta? |
| "Equipo de seguridad incluido para entrenar." (adultos) | Vago | Arnés, pies de gato y casco Petzl (INV l.11) | — |
| "1 clase práctica en roca natural cada 8 clases" / "Excursión de escalada a roca natural" | OK | Mantener; "salida a roca" | escalada en roca quito; ¿Salen a roca? |
| "Inscribir a mi hijo/a" | OK | Mantener | escalada para niños quito |
| "¿Tienes dudas? Toma una clase de prueba" | OK; "Toma" es correcto en EC | Mantener | ¿Hay clase de prueba? |
| (falta) | Vacacional, qué ropa usar, cómo empezar | Agregar vacacional (jul–ago, desde $25, INV l.18) + FAQ | vacacionales quito; que ropa usar para escalar |

### espacios
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "Más que solo paredes." | Débil; "paredes" | "Muro de cuerda de 18 m, boulder y más" | muros de escalada en quito |
| "Zona Boulder: Nuestra joya de la corona…" | Cliché; **falta el muro de cuerda de 18 m**, que es el diferencial (SEO l.19) | Sección propia para el **muro de cuerda**, aparte de la de boulder; renovación de rutas [validar frecuencia] | boulder quito; ¿Qué altura tiene el muro? |
| "Pesas, barras, campus board… antes de atacar la pared." | OK de tono | Mantener (cambiar "pared" por "muro") | escalada deportiva quito |
| "Porque una imagen vale más que mil palabras." | Cliché | Microcopy de colonia o eliminar | la colonia escalada fotos |
| "¿Te falta magnesia, cintas o pies de gato?" | magnesia/magnesio 🟡 | Según la respuesta del cliente | pies de gato quito |
| "Llevamos un muro de escalada directamente a tu fiesta o activación corporativa." | "activación corporativa" es jerga | "evento de empresa, team building" | team building quito |
| (falta) | Lluvia/exterior, restaurante/bar, slackline, Equipo y seguridad | Agregar con honestidad (SEO l.115, l.200) **[validar]** | ¿Qué pasa si llueve? ¿Hay restaurante? |

### danza-aerea
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "Domina la gravedad con gracia y fuerza." | Repite "gravedad"; genérico | Telas y lira desde cero en Quito | telas aéreas quito; danza aérea quito |
| "complemento perfecto para la escalada… core" | "core" es anglicismo (aceptable en fitness) | Fuerza de abdomen y espalda (core) | beneficios |
| "desde las posturas básicas hasta las caídas más emocionantes" | OK de tono (las "caídas" son figuras de telas) | Mantener, aclarando el término | ¿Necesito ser flexible? |
| "Consultar horarios" | Sin horario ni precio | Publicarlos cuando haya dato **[validar]**: es la ventaja frente a la competencia (SEO §5) | ¿Horarios y precio? ¿Edad mínima? |

### muro-movil
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "Escalada a domicilio" | Ok, lúdico | Mantener o "La colonia va a tu evento" | muro de escalada móvil |
| "Dale un toque único a tu fiesta… activación de marca" | "Dale" es imperativo normal (no es un argentinismo); "toque único" y "activación" son genéricos | Casos: cumpleaños, colegios, team building | team building quito; cumpleaños infantiles quito |
| "Completamente seguro para niños y adultos." | Promesa absoluta (§3B) | Instructores certificados, equipo Petzl, protocolo [validar] | ¿Incluye instructores y seguro? |
| "Incluye instructores profesionales / Proporcionamos todo el equipo / Armado y desarmado rápido" | Afirmaciones sin fuente (INV solo dice "alquiler para eventos") | **[validar]** cada una; agregar altura, espacio, personas por hora y factura | ¿Cuánto cuesta alquilar un muro? ¿Qué espacio necesita? |

### outdoor-store
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "Tu equipamiento de montaña, a un paso del muro." | Buen tono | Mantener + Quito | tienda de montaña quito |
| "Equípate con los mejores … marcas reconocidas" | Vago | Marcas reales **[validar]** (¿Petzl?) | petzl quito |
| "Venta de pies de gato (zapatos de escalada)." | ✅ Formato ideal | Mantener; ¿se pueden probar tallas? [validar] | zapatos de escalada quito; ¿Dónde compro pies de gato? |
| "Magnesia, cepillos y esparadrapo." | magnesia/magnesio 🟡 | Según cliente | magnesia quito |
| "Alquiler de equipo para tus salidas." | Sin fuente | **[validar]** | — |

### contacto
| Actual | Problema | Dirección | SEO |
|---|---|---|---|
| "¡Hablemos!" | Genérico | "Escríbele a la colonia" o similar | la colonia escalada whatsapp |
| Horarios L–J 08–22, V 08–21, S–D 09–18 | D4 sin validar; otras fuentes dicen otra cosa (SEO l.17) | **[validar]** | la colonia escalada horarios |
| "Feriados: Consultar en IG" | OK | "Revisa nuestro Instagram" | — |
| FAQ (5 preguntas) | Ya en tú y ecuatoriano: bien. Teléfono D1 | Mantener; agregar parqueo y "¿necesito reservar?"; FAQPage solo tras validar | ¿Dónde parqueo? ¿Necesito reservar? |
| "Cómo llegar" | Sin referencia | "Frente a Plaza de las Américas, Av. República" | escalada cerca de plaza de las américas |

---

## 5. Preguntas abiertas (para Yurak y el cliente)
1. **Yurak:** ¿dónde viste los argentinismos (vos, che, laburo…)? En `wireframes/` y en el sitio publicado no hay. ¿Estaban en `wireframes copy/`, en otro borrador o en un chat?
2. **Cliente:** ¿"magnesio" o "magnesia"? ¿"pies de gato" o "zapatos de escalada" para el equipo del curso?
3. **Cliente:** ¿hay top rope y autoasegurador? ¿Cómo los llaman? ¿El muro de cuerda mide 18 m? ¿El pase diario incluye el muro de cuerda o solo boulder?
4. **Cliente:** ¿usan "parchar", "pana" u otras jergas quiteñas en redes? ¿Hay palabras propias de la colonia (nombre para los miembros, saludo)?
5. **Cliente:** datos D1 (WhatsApp oficial), D2 (dirección), D3 (pase diario), D4 (horarios), D5 (anualidades) y precios de danza aérea, primera vez ($10 [validar]) y muro móvil.
6. **Cliente:** ¿el acceso libre aplica también al curso de niños? ¿El lunes 2x1 incluye la parrillada o es un día con parrillada? ¿Cuál es el descuento familiar exacto?
7. **Cliente:** ¿el muro móvil incluye instructores, equipo y seguro? ¿Qué tamaño tiene y emiten factura?
8. **Cliente:** ¿frecuencia de revisión y renovación del equipo (para "Equipo y seguridad", sin prometer riesgo cero)?
