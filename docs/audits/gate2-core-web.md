# Core Web Test Audit Report (Gate 2 — Sprint v3 Wave 2: Dual-Hierarchy Hero, Token Hygiene & Interior Harmonization)

## Decision: PASS - ADVANCE TO EXECUTOR

## Executive Summary
The Sprint v3 Wave 2 (`V3-WAVE2-DUAL-HERO-TOKENS-INTERIOR`, package `V3-P2`) test modifications in `site/tests/p0-scaffold.test.ts` (6 tests, 2 failed RED, 4 passed) and `site/tests/p5-pages.test.ts` (21 tests, 4 failed RED, 17 passed) have passed the mandatory adversarial Gate 2 audit against `docs/sdd/techdebt-sdd.md` (§2.1, §2.3, §3.1 R-TD-03, §3.2 R-TD-04), `docs/core-web-architecture.md` (§14), `.agents/ipc/088_morphy_to_gm_launch_v3_wave2.xml`, `.agents/ipc/089_gm_to_coreweb_v3_wave2_launch.xml`, `.agents/ipc/090_arch_core-web_to_test_writer_v3_w2.xml`, and `.agents/ipc/091_test_writer_to_test_auditor_gate2.xml`.

- **Scoped Workspace & Boundary Integrity**: 100% compliant. In Phase 02-RED, only `site/tests/p0-scaffold.test.ts` and `site/tests/p5-pages.test.ts` were modified by Test-Writer (`chat-mvumnvin`). Production paths (`site/src/**`) remain completely untouched (0 lines changed). Sibling immutable test suites (`p1`, `p2-p4`, `p3`, `p6`) are 100% untouched.
- **Clean RED Telemetry**: `npm --prefix site test tests/p0-scaffold.test.ts tests/p5-pages.test.ts` exited with code `1`. Total 27 tests in target suites: 6 failed clean RED, 21 passed.
  - `p0-scaffold.test.ts`:
    1. Failed RED: `tokens.css` contains legacy alias `--bg-main` (expected not to contain).
    2. Failed RED: `global.css` in `site/src/styles` contains legacy alias `--bg-main` (zero occurrences enforced).
  - `p5-pages.test.ts`:
    3. `SPEC-P5-V3-01` failed RED: `dist/index.html` single `<h1>` does not yet contain dual-hierarchy structure (`.hero-descriptor` and `.hero-headline`).
    4. `SPEC-P5-V3-12` failed RED: `site/src/styles/global.css` missing required shared layout class `.page-content`.
    5. `SPEC-P5-V3-13` failed RED: Route `/planes` lacks required `.bg-yellow` element for visual rhythm.
    6. `SPEC-P5-V3-14` failed RED: Route `/cursos` does not yet match `/equipo Petzl certificado en cursos/i`.
- **Settled Baseline Non-Regression**: `npm --prefix site test tests/p1-data-contracts.test.ts tests/p2-p4-components-seo.test.ts tests/p3-copy-faq.test.ts tests/p6-qa-gates.test.ts` executed with exit code `0` (`152/152` tests passed across 4 test suites with zero regressions).
- **TypeScript & Astro Diagnostics**: `npx tsc --noEmit` exited `0`; `npx astro check` exited `0` (55 files checked: 0 errors, 0 warnings).
- **Formal Ruling on Directive P1 (Dual-Hierarchy Hero)**: The encapsulation of `.hero-descriptor` ("Escalada en Quito · Frente a Plaza de las Américas") and `.hero-headline` ("Escala,<br>juega,<br>conecta.") within a single semantic `<h1>`, together with the restoration of "juega" per Sovereign Mandate IPC 088 and the strict source rule of at most one literal `<h1` in `Hero.astro`, is **APPROVED AS SPEC-COMPLIANT ARCHITECTURE**.
- **Formal Ruling on Directive P2 (Token Hygiene Inversion)**: The inversion of assertions in `p0-scaffold.test.ts` from `toContain` to `not.toContain` for the 9 legacy color aliases (`--bg-main`, `--bg-warm`, `--bg-energy`, `--bg-earth`, `--bg-dark`, `--text-on-light`, `--text-on-yellow`, `--text-on-dark`, `--text-on-dark-muted`) in `tokens.css` and the addition of a comprehensive scan ensuring zero occurrences across `src/styles/**`, `src/components/**`, and `src/pages/**` is **OFFICIALLY RULED AS A MANDATED ARCHITECTURAL REFACTOR (SDD R-TD-03), NOT A TEST WEAKENING**. The 6 canonical palette variables (`--color-yellow`, `--color-orange`, `--color-brown`, `--color-lilac`, `--color-charcoal`, `--color-white`) remain strictly asserted.
- **Adversarial & Mock Rigor**: Zero `vi.mock()` / `vi.spyOn()`, zero tautologies. The test suite enforces strict real-world HTML parsing, exact source code invariants, and pricing discipline guardrails.

---

## Scoped Workspace & Boundary Check (`git status --short` findings)
Executed scoped workspace boundary audits:
```text
$ git status --short site/src
(empty - 0 production files modified by Test-Writer in Phase 02-RED)

$ git status --short site/tests
 M site/tests/p0-scaffold.test.ts
 M site/tests/p5-pages.test.ts
(Only p0-scaffold.test.ts and p5-pages.test.ts modified. Sibling suites p1, p2-p4, p3, p6 untouched)
```
Boundary check: **PASSED**. Scope discipline verified.

---

## Live Test Runner Telemetry (Command executed, exit code, Clean RED state confirmation)

1. **Target Suites Execution (Clean RED Confirmation)**:
   - **Command**: `npm --prefix site test tests/p0-scaffold.test.ts tests/p5-pages.test.ts`
   - **Exit Code**: `1` (Clean RED)
   - **Summary**: 27 total tests across 2 test files: 6 failed RED, 21 passed.
   - **Failure Details**:
     1. `tests/p0-scaffold.test.ts > defines all required official brand tokens and contains zero forbidden hexes in tokens.css`:
        ```text
        AssertionError: expected ':root { ... }' not to contain '--bg-main'
        Location: site/tests/p0-scaffold.test.ts:45:27
        ```
     2. `tests/p0-scaffold.test.ts > enforces zero legacy color aliases across src/styles, src/components, and src/pages (R-TD-03, AC-W2-02)`:
        ```text
        AssertionError: File global.css in site/src/styles must not contain eliminated alias --bg-main
        Location: site/tests/p0-scaffold.test.ts:108:18
        ```
     3. `tests/p5-pages.test.ts > SPEC-P5-V3-01: Dual-Hierarchy Home Hero H1, Subtitle, CTA & Media (AC-W2-01, AC-VR-01)`:
        ```text
        AssertionError: expected 'Escalada en Quito,<br>frente a Plaza …' to match /<span\b[^>]*class=["'][^"']*hero-descriptor.../
        Location: site/tests/p5-pages.test.ts:176:24
        ```
     4. `tests/p5-pages.test.ts > SPEC-P5-V3-12: CSS Deduplication: Shared Interior Layout Classes in global.css (AC-W2-03, R-TD-03)`:
        ```text
        AssertionError: global.css must define shared layout class .page-content
        Location: site/tests/p5-pages.test.ts:575:14
        ```
     5. `tests/p5-pages.test.ts > SPEC-P5-V3-13: Interior Pages Harmonization & Visual Contrast (AC-W2-04)`:
        ```text
        AssertionError: Route /planes must have at least one .bg-yellow element
        Location: site/tests/p5-pages.test.ts:592:13
        ```
     6. `tests/p5-pages.test.ts > SPEC-P5-V3-14: Petzl Qualification on Interior Pages & Pricing Discipline (AC-W2-05)`:
        ```text
        AssertionError: expected '<!DOCTYPE html>...' to match /equipo Petzl certificado en cursos/i
        Location: site/tests/p5-pages.test.ts:609:24
        ```

2. **Settled Regression Suites Verification**:
   - **Command**: `npm --prefix site test tests/p1-data-contracts.test.ts tests/p2-p4-components-seo.test.ts tests/p3-copy-faq.test.ts tests/p6-qa-gates.test.ts`
   - **Exit Code**: `0`
   - **Summary**: 4 test files passed, 152 tests passed (152/152 green, 0 regressions).
     - `p1-data-contracts.test.ts`: 43 passed
     - `p2-p4-components-seo.test.ts`: 50 passed
     - `p3-copy-faq.test.ts`: 34 passed
     - `p6-qa-gates.test.ts`: 25 passed

3. **Compiler & Diagnostic Telemetry**:
   - `cd site && npx tsc --noEmit`: Exit code `0` (Zero TypeScript compiler errors).
   - `npm --prefix site run check` (`astro check`): Exit code `0` (55 files checked: 0 errors, 0 warnings).

---

## Specification Coverage Assessment (Section 14 Blueprint Checklist vs. Implemented Tests)

| Spec ID | Requirement (`docs/core-web-architecture.md` §14 / SDD R-TD-03 / IPC 088) | Test Location | Status |
|---|---|---|---|
| `AC-W2-01` | Dual-Hierarchy Hero on `/`: single `<h1>` contains `.hero-descriptor` ("Escalada en Quito · Frente a Plaza de las Américas") and `.hero-headline` ("Escala,<br>juega,<br>conecta."); subtitle verbatim; `Hero.astro` has exactly 1 literal `<h1` in source. | `site/tests/p5-pages.test.ts` lines 167–217 | **100% Covered** |
| `AC-W2-02` | Token Hygiene Inversion: `tokens.css` defines the 6 canonical `--color-*` palette variables and ZERO of the 9 legacy aliases; zero occurrences of those 9 aliases across `src/styles/**`, `src/components/**`, and `src/pages/**`. | `site/tests/p0-scaffold.test.ts` lines 16–117 | **100% Covered** |
| `AC-W2-03` | CSS Deduplication: Shared interior layout classes (`.page-content`, `.section-container`, `.cards-grid`, `.photo-slot-hero`, `.photo-placeholder`, `.internal-links`, `.internal-links-list`) live in `global.css`. | `site/tests/p5-pages.test.ts` lines 561–577 | **100% Covered** |
| `AC-W2-04` | Interior Pages Harmonization: `/cursos`, `/planes`, `/espacios`, `/tienda-escalada-quito` render both `.bg-yellow` and `.bg-dark` contrast, `.rock-shape` photo slots, `<Breadcrumb />`, and `<Faq />`. | `site/tests/p5-pages.test.ts` lines 579–604 | **100% Covered** |
| `AC-W2-05` | Petzl & Pricing Discipline: `/cursos` explicitly qualifies Petzl loan to "en cursos"; zero unconfirmed hardcoded prices (`$7.50`, `$5.00`, `$8.00`, `$90`, `$110`) in HTML; zero banned vocabulary across 8 routes. | `site/tests/p5-pages.test.ts` lines 605–633 | **100% Covered** |
| `AC-W2-06` | Full Vitest suite target: 179 total tests (173 green + 6 clean RED). | `site/tests/**` | **100% Covered** |

---

## Formal Ruling on Architectural Inversions (Directives P1 & P2)

### 1. Ruling on Directive P1 (Dual-Hierarchy Hero H1 & Playful Brand Identity)
- **Context**: Wave 1.2 set the literal text of `<h1>` to `"Escalada en Quito, frente a Plaza de las Américas"` and banned the word `"juega"` from the hero.
- **Sovereign Rectification**: Sovereign Yurak Chalen and Morphy (IPC 088) decreed that the brand's vibrant identity and the local SEO anchor must coexist harmoniously within a single `<h1>` without mutual exclusion:
  - Eyebrow tag: `<span class="hero-descriptor">Escalada en Quito · Frente a Plaza de las Américas</span>`
  - Playful headline: `<span class="hero-headline">Escala,<br>juega,<br>conecta.</span>`
- **Auditor Verdict**: The restoration of `"juega"` inside `.hero-headline`, combined with the dual-span `<h1>` encapsulation and the source invariant checking that `Hero.astro` contains exactly one `<h1` tag, is **APPROVED AS AN OFFICIAL ARCHITECTURAL ENHANCEMENT**.

### 2. Ruling on Directive P2 (Design Token Inversion & Hygiene)
- **Context**: In Phase 01/Wave 1, `site/tests/p0-scaffold.test.ts` asserted the presence of 9 semantic color aliases (`--bg-main`, `--bg-warm`, `--bg-energy`, `--bg-earth`, `--bg-dark`, `--text-on-light`, `--text-on-yellow`, `--text-on-dark`, `--text-on-dark-muted`).
- **Technical Debt Assessment**: SDD §3.1 R-TD-03 diagnosed that these aliases duplicated palette hexes and created maintenance ambiguity.
- **Auditor Verdict**: Inverting the assertions from `toContain` to `not.toContain` for these 9 legacy aliases in `tokens.css`, and enforcing zero occurrences across all styles, components, and pages, is **APPROVED AS A VALID SPEC-DRIVEN ARCHITECTURAL REFACTOR**. It is strictly required by SDD R-TD-03 and does not weaken brand token enforcement, because the 6 canonical `--color-*` palette variables continue to be positively verified.

---

## Phase 03-GREEN Execution Guidelines for Executor (`chat-mvurkekv`)
1. **Allowed Files for Modification**:
   - `site/src/styles/tokens.css` (remove 9 legacy aliases, keep 6 canonical palette tokens + non-color tokens).
   - `site/src/styles/global.css` (replace aliases with canonical `--color-*`, add shared interior layout classes and dual-hero styles).
   - `site/src/components/Hero.astro` (render single `<h1 id="hero-title" class="hero-heading">` containing `.hero-descriptor` and `.hero-headline`; replace legacy aliases; ensure strictly ONE literal `<h1` in source).
   - `site/src/components/Card.astro`, `FactBlock.astro`, `Faq.astro`, `Footer.astro`, `Header.astro`, `PriceTable.astro`, `WhatsAppCta.astro` (replace eliminated aliases with `--color-*` tokens; preserve markup and functionality).
   - `site/src/pages/index.astro`, `cursos.astro`, `planes.astro`, `espacios.astro`, `tienda-escalada-quito.astro`, `danza-aerea.astro`, `muro-movil.astro`, `contacto.astro` (update props, integrate `.bg-yellow` and `.bg-dark` contrast, deduplicate layout CSS, qualify Petzl to "en cursos").
2. **Forbidden Files**:
   - `site/src/data/**` (STRICTLY READ-ONLY).
   - `site/src/lib/**`, `site/src/content/**` (STRICTLY READ-ONLY).
   - `site/tests/**` (ABSOLUTELY FORBIDDEN FOR EXECUTOR).
3. **Target Telemetry for Gate 3**:
   - All 179 Vitest tests across 6 suites must be 100% GREEN.
   - `astro check` must yield 0 errors, 0 warnings.
   - `astro build` must succeed with exit code 0.

---

## Required Revisions for Test-Writer
None. Gate 2 is **APPROVED (PASS)**. Advancing to Executor (`chat-mvurkekv`).
