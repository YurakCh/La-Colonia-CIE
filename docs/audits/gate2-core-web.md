# Core Web Test Audit Report (Gate 2 — Sprint v3 Wave 2.8: Real WebP Photography Curation & Canonical SEO Alt Integrity)

## Decision: PASS - ADVANCE TO EXECUTOR

## Executive Summary
The Sprint v3 Wave 2.8 (`V3-WAVE2.8-REAL-PHOTOGRAPHY-CURATION-AND-SEO-ALT`, package `V3-P2.8`) test addition (`SPEC-P5-V3-21`) in `site/tests/p5-pages.test.ts` (28 tests: 1 failed clean RED, 27 passed) has passed the mandatory adversarial Gate 2 audit against `docs/core-web-architecture.md` (§18), `img/manifest.json`, `.agents/ipc/124_gm_to_coreweb_v3_wave2_8_real_photography_curation.xml`, `.agents/ipc/125_arch_core-web_to_test_writer_v3_w2_8.xml`, and `.agents/ipc/126_test_writer_to_test_auditor_gate2.xml`.

- **Scoped Workspace & Boundary Integrity (Axis 1)**: 100% compliant. In Phase 02-RED, only `site/tests/p5-pages.test.ts` was modified by Test-Writer (`chat-mvumnvin`) via pure append of `SPEC-P5-V3-21` (lines 1069–1268). Production code (`site/src/**`), public assets (`site/public/**`), scripts (`site/scripts/**`), and `site/package.json` remain completely untouched (0 lines changed). All 27 existing tests in `p5-pages.test.ts` and all 5 sibling immutable suites (`p0`, `p1`, `p2-p4`, `p3`, `p6`) are 100% untouched.
- **Clean RED Telemetry (Axis 2)**: `npm --prefix site test tests/p5-pages.test.ts` exited with code `1`. Total 28 tests in audited suite: 1 failed clean RED, 27 passed green.
  - `SPEC-P5-V3-21` first cross-verified all 10 curated `(webp, alt)` entries byte-for-byte against `img/manifest.json` (PASS), then failed cleanly RED on disk presence:
    `AssertionError: Curated WebP must exist in public/assets/img: la-colonia-muro-interior-ninos-clase.webp: expected false to be true`.
- **Settled Baseline Non-Regression & Diagnostics (Axis 3)**:
  - `npm --prefix site test tests/p0-scaffold.test.ts tests/p1-data-contracts.test.ts tests/p2-p4-components-seo.test.ts tests/p3-copy-faq.test.ts tests/p6-qa-gates.test.ts` exited with code `0` (`158/158` tests passed across 5 suites, 0 regressions).
  - Workspace total: 186 tests (185 green + 1 clean RED).
  - `cd site; npx tsc --noEmit`: exit code `0`.
  - `npm --prefix site run check` (`astro check`): exit code `0` (56 files checked: 0 errors, 0 warnings).
- **Specification Coverage (Axis 4)**: 100% coverage across `AC-W28-01` (selective 10-file `.webp` curation in `public/assets/img` and `dist/assets/img`, blocking 49-file bloat), `AC-W28-02` (manifest cross-verification, exact `src="/assets/img/<webp>"`, exact SEO `alt`, `loading="lazy"`, `decoding="async"`, explicit numeric `width`/`height`), `AC-W28-03` (zero generic `climber.jpg`, `muro-externo.png`, or `/og/*.jpg` fallbacks inside interior photo slots while leaving `<head>` `og:image` intact), and `AC-W28-04..05`.
- **Adversarial & Anti-Mocking Rigor (Axis 5)**: Zero `vi.mock()` / `vi.spyOn()`, zero stubs, zero tautologies. Inspects real `img/manifest.json`, real filesystem existence and byte sizes, and real Astro-built HTML in `site/dist/`. All 10 curated source `.webp` files in root `img/` were independently verified on disk (65 KB–422 KB).
- **Spec Inversion / Weakening Ruling (Axis 6)**: Zero inversions or test weakenings. All 27 prior tests in `p5-pages.test.ts` remain verbatim.

---

## Scoped Workspace & Boundary Check (`git status --short` findings)
Executed scoped workspace boundary audits:
```text
$ git status --short site/src site/public site/scripts site/package.json site/tests
 M site/tests/p5-pages.test.ts
(0 production/asset/script/package files modified by Test-Writer in Phase 02-RED; sibling suites p0, p1, p2-p4, p3, p6 untouched)
```
Boundary check: **PASSED**. Scope discipline verified.

---

## Live Test Runner Telemetry (Command executed, exit code, Clean RED state confirmation)

1. **Target Suite Execution (Clean RED Confirmation)**:
   - **Command**: `npm --prefix site test tests/p5-pages.test.ts`
   - **Exit Code**: `1` (Clean RED)
   - **Summary**: 28 total tests: 1 failed RED, 27 passed green.
   - **Failure Details**:
     1. `tests/p5-pages.test.ts > SPEC-P5-V3-21: Curated Real WebP Photography & Canonical Manifest Alt Integrity (DIR-W2.8-01, DIR-W2.8-02, AC-W28-01..03)`:
        ```text
        AssertionError: Curated WebP must exist in public/assets/img: la-colonia-muro-interior-ninos-clase.webp: expected false to be true
        Location: site/tests/p5-pages.test.ts:1169:95
        ```

2. **Settled Regression Suites Verification**:
   - **Command**: `npm --prefix site test tests/p0-scaffold.test.ts tests/p1-data-contracts.test.ts tests/p2-p4-components-seo.test.ts tests/p3-copy-faq.test.ts tests/p6-qa-gates.test.ts`
   - **Exit Code**: `0`
   - **Summary**: 5 test files passed, 158 tests passed (158/158 green, 0 regressions).
     - `p0-scaffold.test.ts`: 6 passed
     - `p1-data-contracts.test.ts`: 43 passed
     - `p2-p4-components-seo.test.ts`: 50 passed
     - `p3-copy-faq.test.ts`: 34 passed
     - `p6-qa-gates.test.ts`: 25 passed

3. **Compiler & Diagnostic Telemetry**:
   - `cd site; npx tsc --noEmit`: Exit code `0` (Zero TypeScript compiler errors).
   - `npm --prefix site run check` (`astro check`): Exit code `0` (56 files checked: 0 errors, 0 warnings).

---

## Specification Coverage Assessment (Section 18 Blueprint Checklist vs. Implemented Tests)

| Spec ID | Requirement (`docs/core-web-architecture.md` §18 / IPC 124 / IPC 125) | Test Location | Status |
|---|---|---|---|
| `AC-W28-01` | Selective Curation: Exactly 10 curated `.webp` files copied to `site/public/assets/img/` and built into `site/dist/assets/img/` with `size > 0` (not all 49). | `site/tests/p5-pages.test.ts` lines 1160–1183 | **100% Covered** |
| `AC-W28-02` | Exact Manifest SEO Alt & WebP Wiring: Cross-verified against `img/manifest.json`; all 7 interior pages render assigned `/assets/img/*.webp` with exact `alt`, `loading="lazy"`, `decoding="async"`, `width`, and `height`. | `site/tests/p5-pages.test.ts` lines 1140–1158, 1226–1267 | **100% Covered** |
| `AC-W28-03` | Zero Generic Fallbacks in Photo Slots: None of the 7 interior photo slot containers render `climber.jpg`, `muro-externo.png`, or `/og/*.jpg` (leaving `<head>` `og:image` intact). | `site/tests/p5-pages.test.ts` lines 1218–1224 | **100% Covered** |
| `AC-W28-04` | Boundary & Home Immunity: `index.astro` Hero `climber.*.webp` protected by `SPEC-P5-V3-01`; `data/**`, `lib/**`, `content/**`, `tokens.css`, `robots.txt`, `_headers` untouched. | `site/tests/p5-pages.test.ts` + baseline suites | **100% Covered** |
| `AC-W28-05` | Regression Immunity: Full Vitest suite target 186 tests (185 green + 1 clean RED). | `site/tests/**` | **100% Covered** |

---

## Phase 03-GREEN Execution Guidelines for Executor (`chat-mvurkekv`)
1. **Allowed Files for Modification**:
   - `site/public/assets/img/<10 curated .webp files>`: Copy **ONLY** the 10 curated `.webp` files from root `img/` per §18.2 / IPC 124 (`la-colonia-muro-interior-ninos-clase.webp`, `la-colonia-muro-exterior-quito-2.webp`, `la-colonia-muro-interior-escalada-boulder.webp`, `la-colonia-muro-exterior-quito.webp`, `la-colonia-comunidad-grupal-escalada-quito.webp`, `la-colonia-muro-interior-escalada-quetzal-2.webp`, `la-colonia-muro-interior-escalada-quetzal-3.webp`, `la-colonia-danza-aerea-telas-interior.webp`, `la-colonia-muro-movil-evento-quito.webp`, `la-colonia-muro-exterior-quito-5.webp`). Do NOT copy all 49 candidates.
   - `site/src/pages/{cursos,planes,espacios,tienda-escalada-quito,danza-aerea,muro-movil,contacto}.astro`: Update `<img>` inside `.photo-slot-hero`, `.photo-slot-item`, and `.product-stage-slot` with `src="/assets/img/<webp>"`, exact canonical `alt` from `img/manifest.json`, `loading="lazy"`, `decoding="async"`, and positive numeric `width`/`height`. Preserve container classes and do NOT redeclare `.photo-slot-hero` or `.internal-links-list` in local `<style>` blocks.
2. **Forbidden Files & Invariants**:
   - `site/src/pages/index.astro` (STRICTLY READ-ONLY — keep Home Hero `climber.jpg`).
   - `site/src/data/**`, `site/src/lib/**`, `site/src/content/**`, `site/src/styles/tokens.css`, `site/public/robots.txt`, `site/public/_headers`, `site/public/og/*.jpg` (STRICTLY READ-ONLY).
   - `site/tests/**` (ABSOLUTELY FORBIDDEN FOR EXECUTOR TO MODIFY ANY TEST FILE).
   - `OD-16`: Zero production deployments to `lacolonia.yurakchalen.com`.
3. **Target Telemetry for Gate 3**:
   - All 186 Vitest tests across 6 suites must be 100% GREEN (`p0`: 6, `p1`: 43, `p2-p4`: 50, `p3`: 34, `p5`: 28, `p6`: 25).
   - `npx astro check` must yield 0 errors, 0 warnings.
   - `npm run build` must succeed with exit code 0.

---

## Required Revisions for Test-Writer
None. Gate 2 is **APPROVED (PASS)**. Advancing to Executor (`chat-mvurkekv`).
