# decisions.md: registro operativo de La Colonia CIE

> Lo mantiene el GM (`chat-mvs8g0pm`). Registra decisiones operativas (ODR), el estado de los pods, la propiedad de archivos y los mutex.
> Cascada de especificación: `SDD.md` → `AGENTS.md` → `decisions.md`. **Estado actual: `SDD.md` y `AGENTS.md` no existen todavía.**

## 1. Baseline del proyecto (2026-10-28)

| Campo | Valor |
|---|---|
| Proyecto | La Colonia — Centro Integral de Escalada (Quito, EC) |
| Workspace | `C:\Users\yurak\Documents\Proyectos\La-Colonia` |
| Remote | `https://github.com/YurakCh/La-Colonia-CIE.git` (rama `main`, **público**) |
| Último commit | `8de3687` Publica la maqueta de La Colonia CIE para desplegarla en el Worker |
| Working tree | Limpio tras el cierre y commit de `WF-FAQ-001` (2026-10-30) |
| Stack objetivo | Astro SSG + Vanilla CSS (tokens) + JS vanilla mínimo + Cloudflare |
| Código de producción | **Ninguno.** Sin `package.json`, `src/` ni `tests/` |
| Preview vivo | Worker `la-colonia-cie` → `lacolonia.yurakchalen.com` (Version ID `9c5fe158-1ea3-40f7-9937-39791c9e9e2a`, sirve `wireframes/`) |
| Fuente de diseño | `.agents/rules/brand-rules.md`. Prevalece sobre cualquier token de skills globales |
| Reconocimiento | `docs/project-reconnaissance.md` |

## 2. Estado de gobernanza

| Gate | Estado | Notas |
|---|---|---|
| Phase 0 (scaffolding) | ⏳ Pendiente de autorización | Depende de ODR-001 |
| Gate 1 (blueprint `SDD.md`) | 🔒 Cerrado | Bloqueado por los datos D1–D7 y por ODR-001 a ODR-004 |
| Gate 2 (auditoría de tests) | 🔒 | — |
| Gate 3 (release) | ✅ WF-FAQ-001 firmado | Yurak otorgó Gate 3 el 2026-10-30 (IPC 009). El Gate 3 de producción sigue cerrado hasta completar Phase 0 y Gate 1/2. |

## 3. Registro de ODR

| ID | Fecha | Decisión | Estado |
|---|---|---|---|
| ODR-000 | 2026-10-28 | Los guardrails del skill global `morphy-pipeline-system` sobre tokens "Utilitarian Craft", D1, migraciones, WebP magic bytes y R2 **no aplican** a La Colonia. Mandan `brand-rules.md` y `alcance_proyecto.md`. | ✅ Vigente (GM) |
| ODR-001 | — | Target de despliegue: Workers Static Assets (recomendado) o Cloudflare Pages | ❓ `[HUMAN INPUT REQUIRED]` |
| ODR-002 | — | Flujo de reservas: SaaS, formulario cliente → WhatsApp o backend (fuera de alcance) | ❓ `[HUMAN INPUT REQUIRED]` |
| ODR-003 | — | Oficializar Espacios, Danza aérea, Muro móvil y Outdoor store en el sitemap | ❓ `[HUMAN INPUT REQUIRED]` |
| ODR-004 | — | Tipografía de títulos: licencia de Noyh Geometric o Outfit definitivo | ❓ `[HUMAN INPUT REQUIRED]` |
| ODR-005 | — | Eliminar `wireframes copy/` (paleta prohibida, legado) | ❓ Pendiente de autorización |
| ODR-006 | 2026-10-28 | **WF-FAQ-001:** componente FAQ extensible (`details.faq-item` / `summary.faq-question`, cero JS) en `wireframes/contacto.html`, entre el mapa y el footer, con estilos en `wireframes/style.css`. Prototipo sin SDD por directiva soberana (IPC 003). Sin JSON-LD hasta validar datos. Contenido solo con hechos de `investigacion_colonia.md`; el "pase gratis" sugerido se reemplaza por "clase de prueba" (no hay fuente). | ✅ **GATE 3 FIRMADO Y DESPLEGADO (2026-10-30, IPC 009).** Code Audit APROBADO r1 + QA_APPROVED (0 rechazos). Verificado por GM (+44 líneas en `contacto.html`, +106 en `style.css`). Commiteado junto con `wireframes/index.html`, `decisions.md` y `docs/` y desplegado al Worker oficial `la-colonia-cie` (`lacolonia.yurakchalen.com`). |

## 4. Datos de negocio no verificados (prohibido pasarlos a producción)

D1 teléfono · D2 dirección · D3 precio del pase diario · D4 horarios · D5 anualidades · D6 datos bancarios · D7 fotos y licencias.
Detalle en `docs/project-reconnaissance.md` §3.

## 5. Pods activos y routing

| Rol | chatId | Estado |
|---|---|---|
| Morphy (meta-orquestador) | `main` | Activo |
| GM La Colonia | `chat-mvs8g0pm` | Activo |
| Core Web Domain Architect (`dev`) | — | No creado (propuesto) |
| Hotfix Architect, Wireframe FAQ | `chat-mvsinhfs` | 🔒 Cerrado (WF-FAQ-001 completado y firmado en Gate 3) |
| Hotfix Executor, Wireframe FAQ | `chat-mvsinhm0` | 🔒 Cerrado (WF-FAQ-001 completado) |
| Hotfix Code-Auditor, Wireframe FAQ | `chat-mvsinhs1` | 🔒 Cerrado (WF-FAQ-001 completado) |
| QA Companion (singleton) | `chat-mvsingsk` | Idle. Su prompt tiene placeholders sin resolver; rehidratarlo antes de reusarlo. |
| Docs Agent (singleton) | — | No existe. Crearlo cuando arranque la Phase 0. |
| Cards sin asignar en la carpeta La-Colonia | `chat-mvb65d24`, `chat-mvb65d3g` | Idle y sin rol. No usar sin reasignación explícita. |

## 6. Registro de propiedad de archivos y mutex

| Ruta | Dueño | Notas |
|---|---|---|
| `decisions.md`, `SDD.md`, `AGENTS.md` | GM | Solo el GM escribe (docs-agent sincroniza `docs/`) |
| `package.json`, lockfile, `astro.config.*`, `tsconfig.json`, `wrangler.jsonc` (raíz), `env.d.ts` | **Mutex GM** | Cambios serializados y nunca concurrentes |
| `src/`, `tests/`, `public/` | Pod Core Web (cuando exista) | Sin dueño activo |
| `wireframes/` | Congelado (referencia y preview) | Solo lectura para los pods. Locks de WF-FAQ-001 liberados tras Gate 3. |
| `wireframes/contacto.html`, `wireframes/style.css`, `wireframes/index.html` | 🔓 Liberados | Commiteados y desplegados en el cierre de WF-FAQ-001 (IPC 009) |
| `Brand-docs-do-not-upload-anywhere/` | Yurak | Fuera de git. Prohibido copiarlo a `public/` sin exportar y aprobar. |
| `.agents/` | GM / Morphy | Fuera de git |

**Suites rojas activas:** ninguna.
**Numeración de migraciones:** no aplica (sin base de datos por alcance §4).
