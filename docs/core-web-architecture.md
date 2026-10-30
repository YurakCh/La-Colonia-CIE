# Core Web Architecture Specification — Wave 1 (P0), Wave 2 (P1), Wave 3A (P2+P4), Wave 4 (P5) & Wave 5 (P6 QA & CI Gates)

## 1. Executive Summary & Domain Scope

### 1.1 Architectural Topology & Runtime Strategy
- **Target System**: Static multi-page website for *La Colonia — Centro Integral de Escalada* (Quito, Ecuador), built with Astro (`output: 'static'`) inside the isolated production subfolder `site/` (`C:\Users\yurak\Documents\Proyectos\La-Colonia\site`) and targeting Cloudflare Pages (`site/dist/`).
- **Locale & Voice**: Ecuadorian Spanish only (`lang="es-EC"`), `tú`/`ustedes` form, adhering strictly to `docs/copy-guide.md` and `docs/sdd/sdd.md` §5.2 (`R-C1`..`R-C11`).
- **Active Mission**: `WAVE5-P6-QA-CI-GATES` (Route A — Full TDD Lifecycle with Gate 1 pre-approved in `docs/sdd/sdd.md` v1.0 §7 & §8, and Gate 3 for Wave 4 officially signed off per `.agents/ipc/031_morphy_sovereign_signoff_wave4_start_wave5.xml` and `.agents/ipc/032_gm_to_core_architect_wave5_p6.xml`).
- **Completed & Locked Baselines (106/106 tests 100% GREEN)**:
  - Wave 1 / Package P0 (`WAVE1-P0-SCAFFOLD`): `site/tests/p0-scaffold.test.ts` (5/5 GREEN, settled & immutable).
  - Wave 2 / Package P1 (`WAVE2-P1-DATA-CONTRACTS`): `site/tests/p1-data-contracts.test.ts` (30/30 GREEN, settled & immutable).
  - Wave 3A / Packages P2 + P4 (`WAVE3A-P2-P4-COMPONENTS-SEO`): `site/tests/p2-p4-components-seo.test.ts` (32/32 GREEN, settled & immutable).
  - Wave 3B / Package P3 (`WAVE3B-P3-COPY-FAQ`): `site/tests/p3-copy-faq.test.ts` (29/29 GREEN, settled & immutable).
  - Wave 4 / Package P5 (`WAVE4-P5-PAGE-ASSEMBLY`): `site/tests/p5-pages.test.ts` (10/10 GREEN, settled & immutable).
  - Baseline guarantee: All 106 tests across the 5 settled suites MUST remain 100% GREEN during every test and regression run.

### 1.2 Domain Boundary Enforcement (`DOMAIN BOUNDARY ENFORCEMENT`)
- **Active Wave 5 (P6 QA & CI Gates) Exclusive File Lock (`decisions.md` §7 & `.agents/ipc/032_gm_to_core_architect_wave5_p6.xml`)**:
  - `docs/core-web-architecture.md` (this architecture specification)
  - `site/tests/p6-qa-gates.test.ts` (Exclusive target test file for `Test-Writer`)
  - `site/scripts/qa/**` (Executor — automated QA scanner scripts, validators, and runners)
  - `site/reports/**` (Executor — QA validation summaries, reports, and output logs)
  - `.github/workflows/**` (Executor — CI automation workflow for GitHub Actions)
- **Settled Immutable Test Suites (100% Read-Only, Zero Mutation Tolerance)**:
  - `site/tests/p0-scaffold.test.ts`
  - `site/tests/p1-data-contracts.test.ts`
  - `site/tests/p2-p4-components-seo.test.ts`
  - `site/tests/p3-copy-faq.test.ts`
  - `site/tests/p5-pages.test.ts`
- **Forbidden Paths in Wave 5 (Zero Mutation Tolerance — Read-Only for Scanners)**:
  - `site/src/**` (All 8 production routes, components, layouts, data, content, styles, and assets are settled; read-only for scanning)
  - `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/vitest.config.ts`
  - `wireframes/**`, `wireframes copy/**`, `Brand-docs-do-not-upload-anywhere/**`

---

## 2. Data Models, Schemas & Storage Contracts

### 2.1 Acceptance Criteria Compliance Data Model (`site/reports/ac-compliance-report.json`)
The automated QA runners in `site/scripts/qa/` evaluate `AC-01` through `AC-20` from `docs/sdd/sdd.md` §7 and persist a deterministic compliance record at `site/reports/ac-compliance-report.json`:
```ts
export interface AcCriterionResult {
  id: string; // e.g., 'AC-01', 'AC-02', etc.
  description: string;
  status: 'PASS' | 'FAIL';
  details?: string;
  matchesCount?: number;
}

export interface AcComplianceReport {
  timestamp: string;
  project: 'La Colonia — Centro Integral de Escalada';
  generator: 'site/scripts/qa/run-ac-gates.ts';
  summary: {
    total: number;
    passed: number;
    failed: number;
    allPassed: boolean;
  };
  criteria: Record<string, AcCriterionResult>;
}
```

---

## 3. Interface & API Contracts

### 3.1 QA Scanner Modules (`site/scripts/qa/*.ts`)
All QA scanners are self-contained TypeScript modules executable via `tsx` or imported directly by Vitest in `site/tests/p6-qa-gates.test.ts`.

#### 1. `site/scripts/qa/scan-banned-words.ts` (`AC-02` / `R-C3` / `OD-07`)
- **Exported Function**:
  ```ts
  export interface BannedWordMatch {
    file: string;
    line: number;
    term: string;
    snippet: string;
  }
  export function scanBannedWords(targetDirs: string[]): BannedWordMatch[];
  ```
- **Banned Term Dictionary**:
  `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `pax` (unit), `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `líder indiscutible`, `estándar mundial de oro`, `premium`, `experiencia única`, `inolvidable`, `tenés`, `querés`, `sumate`, `escalá`.
- **Target Directories**: `site/src/` and `site/dist/`.
- **Invariant**: Length of returned matches array MUST be exactly `0`.

#### 2. `site/scripts/qa/scan-phones-nap.ts` (`AC-10` / `AC-11` / `OD-03`)
- **Exported Function**:
  ```ts
  export interface PhoneScanResult {
    deprecatedMatches: { file: string; line: number; term: string }[];
    officialPhoneFound: boolean;
    officialAddressFound: boolean;
  }
  export function scanPhonesAndNap(distDir: string, srcDir: string): PhoneScanResult;
  ```
- **Deprecated Numbers**: `98 319 4361`, `983194361`, `98 471 9495`, `984719495`.
- **Mandatory Terms**:
  - Official WhatsApp: `+593 99 920 1024` / `+593999201024` (in CTA links and NAP).
  - Official Address: `Av. República N35-231 y Francisco Hernández` and `frente a Plaza de las Américas`.

#### 3. `site/scripts/qa/validate-schemas.ts` (`AC-05` / `AC-06` / `AC-09` / `AC-15`)
- **Exported Function**:
  ```ts
  export interface SchemaValidationResult {
    route: string;
    schemas: Array<Record<string, unknown>>;
    validJson: boolean;
    errors: string[];
  }
  export function validateDistSchemas(distDir: string): SchemaValidationResult[];
  ```
- **Invariants**:
  - Every `<script type="application/ld+json">` across all 8 static HTML pages parses with `JSON.parse` with 0 syntax errors.
  - `openingHoursSpecification` MUST NOT be emitted when `hours.status !== 'confirmed'` (`AC-06`).
  - `aggregateRating` MUST NOT be emitted (`R-D4`).
  - Offer catalog with unconfirmed prices MUST NOT emit prices (`AC-09`).
  - FAQ questions match rendered FAQ items 1:1 (`AC-15`).

#### 4. `site/scripts/qa/check-links.ts` (`AC-16` / `SDD §3.4`)
- **Exported Function**:
  ```ts
  export interface LinkCheckResult {
    brokenLinks: { from: string; to: string }[];
    matrixCompliant: boolean;
    missingMatrixLinks: { from: string; missing: string }[];
    genericAnchors: { from: string; text: string }[];
  }
  export function checkInternalLinks(distDir: string): LinkCheckResult;
  ```
- **Invariants**:
  - All internal `href` targets resolve to existing files in `site/dist/`.
  - Every route satisfies `INTERNAL_LINKS[route]`.
  - Zero `"clic aquí"` or `"click aquí"` anchors.

#### 5. `site/scripts/qa/validate-wcag.ts` (`AC-03` / `AC-04` / `AC-14` / `AC-18` / `AC-19`)
- **Exported Function**:
  ```ts
  export interface WcagValidationResult {
    route: string;
    h1Count: number;
    hasSkipLink: boolean;
    hasHeaderBanner: boolean;
    hasMainContent: boolean;
    hasFooterContentInfo: boolean;
    hasLangEsEc: boolean;
    imagesMissingAltOrDimensions: string[];
    detailsFaqCount: number;
  }
  export function validateWcagSemantics(distDir: string): WcagValidationResult[];
  ```

#### 6. `site/scripts/qa/verify-geo.ts` (`AC-01` / `AC-12` / `AC-13`)
- **Exported Function**:
  ```ts
  export interface GeoVerificationResult {
    robotsValid: boolean;
    llmsTxtValid: boolean;
    sitemapValid: boolean;
    errors: string[];
  }
  export function verifyGeoAssets(distDir: string): GeoVerificationResult;
  ```

#### 7. `site/scripts/qa/run-ac-gates.ts`
Master orchestrator script that runs all scanners, aggregates results for `AC-01` through `AC-20`, and writes `site/reports/ac-compliance-report.json`.

### 3.2 GitHub Actions CI Pipeline (`.github/workflows/ci.yml`)
Path: `.github/workflows/ci.yml`
```yaml
name: CI Quality Gates

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  quality-gates:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
          cache-dependency-path: site/package-lock.json

      - name: Install dependencies
        run: |
          cd site
          npm ci

      - name: Static Typecheck
        run: |
          cd site
          npx tsc --noEmit

      - name: Astro Diagnostics
        run: |
          cd site
          npx astro check

      - name: Vitest Comprehensive Test Suite
        run: |
          cd site
          npx vitest run

      - name: Production Static Build
        run: |
          cd site
          npm run build

      - name: QA Automated Gate Verification
        run: |
          cd site
          npx vitest run tests/p6-qa-gates.test.ts
```

---

## 4. Security, Asset & Design System Invariants

1. **Brand-docs Isolation (`AC-17`)**:
   - `Brand-docs-do-not-upload-anywhere/` MUST be explicitly ignored in `.gitignore`.
   - `git ls-files` verification in CI ensures zero brand doc leaks.
2. **Deterministic Compliance Reporting**:
   - `site/reports/ac-compliance-report.json` provides an auditable, machine-readable record of criteria verification.
3. **Zero Mutation Rule**:
   - All QA scanners and CI workflows run purely in read-only mode against `site/src/` and `site/dist/`.

---

## 5. Resilience, Fallback & Error Boundaries

1. **Deterministic Exit Codes**:
   - All QA scanners return non-zero exit codes if any violation is discovered, halting the CI pipeline immediately.
2. **Node File Inspection Fallbacks**:
   - Scanners handle missing files or directories gracefully with explicit diagnostic error messages rather than unhandled crashes.

---

## 6. Architectural Decision Records (ADRs)

- **ADR-P6-01: Modular Node/TypeScript QA Scanners**:
  QA tools in `site/scripts/qa/` are authored as modular TypeScript files exporting testable pure functions. This allows them to be executed both as standalone CLI scripts and imported directly into Vitest suites without duplication.
- **ADR-P6-02: Deterministic Machine-Readable Compliance Artifact**:
  Generating `site/reports/ac-compliance-report.json` establishes a formal, verifiable audit trail for Yurak's sovereign Gate 3 review and future Wave 6 releases.
- **ADR-P6-03: Zero-Dependency CI Workflow**:
  The GitHub Actions workflow uses standard official GitHub Actions (`actions/checkout@v4`, `actions/setup-node@v4`) and standard npm scripts from `site/package.json` with zero external third-party actions.

---

## 7. Gate 1 Review Checklist

- [x] Master SDD `docs/sdd/sdd.md` v1.0 approved by Yurak Chalen (`2026-10-30`).
- [x] Waves 1, 2, 3A, 3B, and 4 complete & certified (106/106 tests GREEN).
- [x] Gate 3 for Wave 4 officially signed off (`IPC 031`).
- [x] Wave 5 (P6 QA & CI Gates) authorized by GM Brief (`IPC 032`).
- [x] Wave 5 (P6 QA & CI Gates) complete & certified, Code Audit APPROVED (`IPC code_verdict_core-web_w5_r1.xml`, 114/114 tests GREEN, 20/20 criteria passed in `site/reports/ac-compliance-report.json`).

---

## 8. Phase 02 Test-Writer Dispatch Briefing (`site/tests/p6-qa-gates.test.ts`)

### 8.1 Target Test File & Boundary Locks
- **Exclusive Target Test File**: `site/tests/p6-qa-gates.test.ts`
- **Settled Immutable Test Suites (DO NOT TOUCH)**:
  - `site/tests/p0-scaffold.test.ts` (5 tests — 100% immutable)
  - `site/tests/p1-data-contracts.test.ts` (30 tests — 100% immutable)
  - `site/tests/p2-p4-components-seo.test.ts` (32 tests — 100% immutable)
  - `site/tests/p3-copy-faq.test.ts` (29 tests — 100% immutable)
  - `site/tests/p5-pages.test.ts` (10 tests — 100% immutable)
- **Forbidden Directories for Test-Writer**:
  The Test-Writer MUST NOT create or modify any file outside `site/tests/p6-qa-gates.test.ts`.

### 8.2 Exact Module Import Paths & Inspection Strategy in Vitest
```ts
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';
```

### 8.3 Mandatory Assertions Checklist (`SPEC-P6-01` .. `SPEC-P6-08`)

1. **`SPEC-P6-01`: Banned Vocabulary Scanner (`AC-02` / `R-C3` / `OD-07`)**:
   - Recursively scans all source files in `site/src/` and all built HTML in `site/dist/`.
   - Asserts 0 occurrences of:
     `magnesia`, `soga`, `parchar`, `parche`, `finde`, `somos la bomba`, `brutal`, `mega bonus`, `/pax`, `pax`, `cero riesgos`, `completamente seguro`, `100% seguro`, `garantizad`, `riesgo cero`, `lorem ipsum`, `[validar]`, `auto-belay`, `rocódromo`, `líder indiscutible`, `estándar mundial de oro`, `premium`, `experiencia única`, `inolvidable`, `tenés`, `querés`, `sumate`, `escalá`.

2. **`SPEC-P6-02`: Legacy Phone & Official NAP Perimeter (`AC-10` / `AC-11` / `OD-03`)**:
   - Asserts 0 occurrences of deprecated phones across `site/src/` and `site/dist/`:
     `98 319 4361`, `983194361`, `98 471 9495`, `984719495`.
   - Asserts official WhatsApp number `+593 99 920 1024` / `+593999201024` is present in NAP, footer, and conversion links.
   - Asserts official address and landmark in footer and contacto page (`Av. República N35-231 y Francisco Hernández`, `Plaza de las Américas`).

3. **`SPEC-P6-03`: JSON-LD Schema Syntax & Completeness (`AC-05`, `AC-06`, `AC-09`, `AC-15`)**:
   - Parses every `<script type="application/ld+json">` in all 8 HTML files in `site/dist/`:
     * Validates JSON syntax.
     * Asserts mandatory schemas per route.
     * Asserts `openingHoursSpecification` is NOT emitted while `hours.status !== 'confirmed'`.
     * Asserts `aggregateRating` is NOT emitted (`R-D4`).
     * Asserts FAQ items match `mainEntity` questions 1:1.

4. **`SPEC-P6-04`: Internal Linking Matrix & Zero Broken Links (`AC-16` / `SDD §3.4`)**:
   - Crawls all internal `<a>` links in `site/dist/` and verifies they resolve to existing files.
   - Asserts all target links in `INTERNAL_LINKS[route]` are present.
   - Asserts 0 generic `"clic aquí"` anchors.

5. **`SPEC-P6-05`: WCAG 2.1 AA Semantics & Landmarks (`AC-03`, `AC-04`, `AC-14`, `AC-18`, `AC-19`)**:
   - Exactly one `<h1>` per page.
   - Skip link `.skip-link` pointing to `#contenido`.
   - Landmarks `<header role="banner">`, `<main id="contenido">`, `<footer role="contentinfo">`, `<nav aria-label="...">`.
   - `lang="es-EC"` on all 8 pages, 0 English sections (`lang="en"`).
   - Content images have explicit `width`, `height`, and descriptive Spanish `alt`.
   - `<script` tags in `dist/` restricted only to JSON-LD and inline nav toggle (< 2 KB).

6. **`SPEC-P6-06`: Static Assets & GEO Crawl Verification (`AC-01`, `AC-12`, `AC-13`)**:
   - `dist/robots.txt` exists and configures AI bots (GPTBot, ClaudeBot, etc.) and sitemap directive.
   - `dist/llms.txt` exists, lists all 8 routes, and contains zero pending or unknown facts.
   - `dist/sitemap-index.xml` exists.
   - All 8 routes exist in `dist/`.

7. **`SPEC-P6-07`: Brand Docs Git Protection (`AC-17`)**:
   - Asserts `Brand-docs-do-not-upload-anywhere/` is in root `.gitignore`.
   - Verifies brand docs are not tracked in git index.

8. **`SPEC-P6-08`: GitHub Actions CI Workflow Structure (`P6-7`)**:
   - Asserts `.github/workflows/ci.yml` exists.
   - Verifies workflow triggers on `push` and `pull_request` to `main`.
   - Verifies steps include: checkout, setup node, dependency install, static typecheck, astro check, vitest run, and build.
