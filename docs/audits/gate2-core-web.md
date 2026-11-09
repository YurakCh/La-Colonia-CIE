# Core Web Test Audit Report (Gate 2 — Sprint v3 Wave 2.6: Brand Images, Favicons & Hrefs Integrity)

## Decision: PASS - ADVANCE TO EXECUTOR

## Executive Summary
The Sprint v3 Wave 2.6 (`V3-WAVE2.6-ASSETS-IMAGES-ICONS-AND-HREFS-AUDIT`, package `V3-P2.6`) test modifications in `site/tests/p5-pages.test.ts` (25 tests: 2 failed clean RED, 23 passed) have passed the mandatory adversarial Gate 2 audit against `docs/core-web-architecture.md` (§16), `decisions.md` (DEC-20261109-W2.6-01), `.agents/ipc/105_morphy_to_gm_launch_v3_wave2_6_images_icons_and_hrefs.xml`, `.agents/ipc/106_gm_to_coreweb_v3_wave2_6_images_icons_hrefs.xml`, `.agents/ipc/107_arch_core-web_to_test_writer_v3_w2_6.xml`, and `.agents/ipc/108_test_writer_to_test_auditor_gate2.xml`.

- **Scoped Workspace & Boundary Integrity**: 100% compliant. In Phase 02-RED, only `site/tests/p5-pages.test.ts` was modified by Test-Writer (`chat-mvumnvin`). Production paths (`site/src/**`) remain completely untouched (0 lines changed). Sibling immutable test suites (`p0`, `p1`, `p2-p4`, `p3`, `p6`) are 100% untouched.
- **Clean RED Telemetry**: `npm --prefix site test tests/p5-pages.test.ts` exited with code `1`. Total 25 tests in audited suite: 2 failed clean RED, 23 passed green.
  - `SPEC-P5-V3-17` failed RED: `site/public/assets/brand/mascota.svg` does not yet exist on disk, favicons are missing from `<head>` across built routes, and interior pages still render `<p class="photo-placeholder">` elements instead of real `<img>` tags.
  - `SPEC-P5-V3-18` failed RED: Local image `src="/assets/brand/isotipo-line-light.svg"` in route `/` does not yet resolve to an existing file in `site/dist/`.
- **Settled Baseline Non-Regression**: `npm --prefix site test tests/p0-scaffold.test.ts tests/p1-data-contracts.test.ts tests/p2-p4-components-seo.test.ts tests/p3-copy-faq.test.ts tests/p6-qa-gates.test.ts` executed with exit code `0` (`158/158` tests passed across 5 test suites with zero regressions).
- **TypeScript & Astro Diagnostics**: `cd site; npx tsc --noEmit` exited `0`; `npm --prefix site run check` (`astro check`) exited `0` (55 files checked: 0 errors, 0 warnings).
- **Formal Ruling on Directives DIR-W2.6-01 & DIR-W2.6-02 (Brand Assets & Favicons)**: Mirroring brand SVGs to `public/assets/brand/`, providing `favicon.svg` and `favicon.ico` in `public/`, and declaring canonical favicon `<link>` tags in `<head>` is **APPROVED AS AN ESSENTIAL ASSET ARCHITECTURE REQUIREMENT** per Sovereign Mandate IPC 105.
- **Formal Ruling on Directive DIR-W2.6-03 (Interior Visual Imagery)**: Replacing empty wireframe text placeholders (`<p class="photo-placeholder">`) with real rendered `<img>` elements containing descriptive Spanish alt text matching `photo-slots.ts` across all 7 interior pages is **APPROVED AS A MANDATORY VISUAL UPGRADE**.
- **Formal Ruling on Directive DIR-W2.6-04 (Exhaustive Asset & Link Integrity)**: Enforcing 0 broken images, 0 broken og:images, and 0 broken links across all 8 routes provides airtight regression prevention.
- **Adversarial & Mock Rigor**: Zero `vi.mock()` / `vi.spyOn()`, zero tautologies. The test suite enforces strict real-world disk existence, non-zero file sizes, exhaustive HTML parsing, and complete link validation.

---

## Scoped Workspace & Boundary Check (`git status --short` findings)
Executed scoped workspace boundary audits:
```text
$ git status --short site/src
(empty - 0 production files modified by Test-Writer in Phase 02-RED)

$ git status --short site/tests
 M site/tests/p5-pages.test.ts
(Only p5-pages.test.ts modified. Sibling suites p0, p1, p2-p4, p3, p6 untouched)
```
Boundary check: **PASSED**. Scope discipline verified.

---

## Live Test Runner Telemetry (Command executed, exit code, Clean RED state confirmation)

1. **Target Suite Execution (Clean RED Confirmation)**:
   - **Command**: `npm --prefix site test tests/p5-pages.test.ts`
   - **Exit Code**: `1` (Clean RED)
   - **Summary**: 25 total tests: 2 failed RED, 23 passed green.
   - **Failure Details**:
     1. `tests/p5-pages.test.ts > SPEC-P5-V3-17: Brand Assets, Favicons & Interior Visual Imagery Resolution (DIR-W2.6-04-A, AC-W26-01..03)`:
        ```text
        AssertionError: Required asset on disk must exist: C:\Users\yurak\Documents\Proyectos\La-Colonia\site\public\assets\brand\mascota.svg: expected false to be true
        Location: site/tests/p5-pages.test.ts:748:86
        ```
     2. `tests/p5-pages.test.ts > SPEC-P5-V3-18: Exhaustive <img src>, og:image, and <a href> Integrity Across All 8 Built Routes (DIR-W2.6-04-B, AC-W26-04)`:
        ```text
        AssertionError: Local image src="/assets/brand/isotipo-line-light.svg" in route / must resolve to an existing file in dist: expected false to be true
        Location: site/tests/p5-pages.test.ts:848:13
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
   - `npm --prefix site run check` (`astro check`): Exit code `0` (55 files checked: 0 errors, 0 warnings).

---

## Specification Coverage Assessment (Section 16 Blueprint Checklist vs. Implemented Tests)

| Spec ID | Requirement (`docs/core-web-architecture.md` §16 / IPC 105 / IPC 106) | Test Location | Status |
|---|---|---|---|
| `AC-W26-01` | Brand Assets in `public/`: SVGs exist in `site/public/assets/brand/`; `/assets/brand/mascota.svg` and `isotipo-line-light.svg` return HTTP 200; `/og/tienda-escalada-quito.jpg` exists on disk. | `site/tests/p5-pages.test.ts` lines 735–749 | **100% Covered** |
| `AC-W26-02` | Favicon & Head Icons: `favicon.svg` and `favicon.ico` present in `site/public/`; `<link rel="icon">` tags present in `<head>` across all 8 routes. | `site/tests/p5-pages.test.ts` lines 751–772 | **100% Covered** |
| `AC-W26-03` | Interior Visual Imagery: All 7 interior pages render real `<img>` elements in photo slots with non-empty Spanish alt text; zero `<p class="photo-placeholder">` in `dist/`. | `site/tests/p5-pages.test.ts` lines 774–812 | **100% Covered** |
| `AC-W26-04` | Exhaustive Link & Asset Audit: 100% of `<img src>`, `og:image`, and `<a href>` resolve to valid assets, routes, or protocols; 0 broken links, 0 broken images across all 8 routes. | `site/tests/p5-pages.test.ts` lines 815–936 | **100% Covered** |
| `AC-W26-05` | Full Vitest suite target: 183 total tests (181 green + 2 clean RED). | `site/tests/**` | **100% Covered** |

---

## Phase 03-GREEN Execution Guidelines for Executor (`chat-mvurkekv`)
1. **Allowed Files for Modification**:
   - `site/public/assets/brand/*`: Copy `mascota.svg`, `isotipo-line-light.svg`, `isotipo-line.svg`, `isotipo-color.svg` from `site/src/assets/brand/`.
   - `site/public/og/tienda-escalada-quito.jpg`: Copy from `site/public/og/outdoor-store.jpg`.
   - `site/public/favicon.svg` & `site/public/favicon.ico`: Provide valid SVG and binary ICO favicons.
   - `site/src/layouts/BaseLayout.astro`: Add `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` and `<link rel="icon" href="/favicon.ico" />` in `<head>`.
   - `site/src/styles/global.css`: Ensure child `img` inside `.photo-slot-hero`, `.photo-slot-item`, `.product-stage-slot` have `width: 100%; height: 100%; object-fit: cover; display: block;`. (DO NOT remove `.photo-placeholder` or `.photo-slot-hero` selector names from global.css).
   - `site/src/pages/{cursos,planes,espacios,tienda-escalada-quito,danza-aerea,muro-movil,contacto}.astro`: Replace `<p class="photo-placeholder">` with real rendered `<img>` elements with non-empty alt text. Remove unused local `.photo-placeholder` rules.
2. **Forbidden Files**:
   - `site/src/data/**` (STRICTLY READ-ONLY).
   - `site/src/lib/**`, `site/src/content/**` (STRICTLY READ-ONLY).
   - `site/src/styles/tokens.css` (STRICTLY READ-ONLY).
   - `site/tests/**` (ABSOLUTELY FORBIDDEN FOR EXECUTOR TO MODIFY ANY TEST FILE).
3. **Target Telemetry for Gate 3**:
   - All 183 Vitest tests across 6 suites must be 100% GREEN.
   - `npx astro check` must yield 0 errors, 0 warnings.
   - `npm run build` must succeed with exit code 0.

---

## Required Revisions for Test-Writer
None. Gate 2 is **APPROVED (PASS)**. Advancing to Executor (`chat-mvurkekv`).
