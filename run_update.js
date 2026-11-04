const fs = require("fs");
const path = "C:/Users/yurak/Documents/Proyectos/La-Colonia/decisions.md";
let content = fs.readFileSync(path, "utf8");

content = content.replace(
  "**Cascada normativa vigente (`docs/sdd/sdd.md` v1.0 + `docs/sdd/ui-refinement-sdd.md` v2.0):**",
  "**Cascada normativa vigente (`docs/sdd/techdebt-sdd.md` v3.0 MASTER + `docs/sdd/sdd.md` v1.0 + `docs/sdd/ui-refinement-sdd.md` v2.0):**"
);
content = content.replace(
  "> (1) Decisiones de propietario",
  "> (1) **SDD v3 MASTER: `docs/sdd/techdebt-sdd.md` (Visual Restoration & Tech-Debt Remediation)** \u2192 (2) Decisiones de propietario"
);

content = content.replace(
  "Especificaci\u00f3n Maestra | `docs/sdd/sdd.md` v1.0 (**Gate 1 Approved \u2014 Ready for GM Pod Slicing**, 2026-10-30)",
  "Especificaci\u00f3n Maestra | `docs/sdd/techdebt-sdd.md` v3.0 (**Gate 1 Baseline \u2014 Ready for GM Pod Slicing**, 2026-10-30) + `docs/sdd/sdd.md` v1.0"
);

const addition = `
### Sprint v3: Visual Restoration & Tech-Debt Remediation (\`docs/sdd/techdebt-sdd.md\`)

| Gate / Fase | Estado | Notas |
|---|---|---|
| **Gate 1 (v3 Architecture Blueprint)** | \u2705 **BASELINE ESTABLECIDO (2026-10-30)** | \`docs/sdd/techdebt-sdd.md\` establecido por Yurak Chalen (IPC 061). |
| **Sprint v3 \u2014 Wave 1 (V3-P1 Visual Soul & Components)** | \uD83D\uDD25 **ACTIVO** | \`site/src/pages/index.astro\`, \`site/src/components/Hero.astro\`, \`site/src/components/Footer.astro\`, \`site/src/styles/global.css\`, \`site/tests/...\` |
| **Sprint v3 \u2014 Wave 2 (V3-P2 Interior Pages & Prices)** | \u23F3 **PENDIENTE** | \`site/src/pages/*.astro\` (cursos, planes, espacios, tienda-escalada-quito), \`site/src/data/business.ts\` (precios confirmados) |
| **Sprint v3 \u2014 Wave 3 (V3-P3 Honest QA & CSS Hygiene)** | \u23F3 **PENDIENTE** | \`site/scripts/qa/**\`, \`site/tests/p6-qa-gates.test.ts\`, \`site/reports/ac-compliance-report.json\` |
| **Gate 3 (Inspecci\u00f3n Soberana)** | \u23F3 **PENDIENTE** | Briefing a Yurak en test.yurakchalen.com. **OD-16: Cero deploys a producci\u00f3n sin aprobaci\u00f3n expl\u00edcita.** |

### Matriz Sprint v3 (\`docs/sdd/techdebt-sdd.md\`)

| Pod / Rol | Orden / Deps | Rutas Permitidas (Lock Exclusivo durante su turno) | Rutas Prohibidas |
|---|---|---|---|
| **V3-P1 \u2014 Visual Soul & Components (\`Pod Core Web\`)** | \uD83D\uDD25 **ACTIVO (Sprint v3 Wave 1)** | \`site/src/pages/index.astro\`, \`site/src/components/Hero.astro\`, \`site/src/components/Footer.astro\`, \`site/src/styles/global.css\`, \`site/src/assets/brand/**\`, \`site/src/assets/img/**\`, \`site/tests/p5-pages.test.ts\`, \`docs/core-web-architecture.md\` | All \`site/src/data/**\` (read-only), \`site/src/lib/**\` (read-only), \`site/src/content/**\` (read-only) |
| **V3-P2 \u2014 Interior Pages & Prices (\`Pod Core Web\` + \`Pod Content\`)** | \u23F3 **PENDIENTE (Wave 2)** | \`site/src/pages/cursos.astro\`, \`planes.astro\`, \`espacios.astro\`, \`tienda-escalada-quito.astro\`, \`contacto.astro\`, \`danza-aerea.astro\`, \`muro-movil.astro\`, \`site/src/data/business.ts\` (precios), \`site/src/content/pages/**\` | \`site/scripts/qa/**\` |
| **V3-P3 \u2014 Honest QA & CSS Hygiene (\`Pod Core Web\`)** | \u23F3 **PENDIENTE (Wave 3)** | \`site/scripts/qa/**\`, \`site/tests/p6-qa-gates.test.ts\`, \`site/reports/**\`, \`site/src/styles/global.css\` (deduplicaci\u00f3n), \`.github/workflows/**\` | \`site/src/pages/**\` (read-only), \`site/src/components/**\` (read-only) |

**Suites rojas activas Sprint v3:**
- \`Pod Core Web (Sprint v3 Wave 1: V3-P1 Visual Soul & Components)\`: \`site/src/pages/index.astro\`, \`Hero.astro\`, \`Footer.astro\`, \`global.css\` \u2014 Tests de regresi\u00f3n 142+ + nuevos tests visuales AC-VR-01..09.
- **Suites asentadas inmutables (100% GREEN obligatorio):** v1 P0-P7 (114 tests) + v2 P0-P6 (142 tests) = **256+ tests base asentados**.
**Numeraci\u00f3n de migraciones:** no aplica (\`X1\`: cero base de datos).
`;

content = content + addition;
fs.writeFileSync(path, content, "utf8");
console.log("done");
