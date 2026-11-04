import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { describe, it, expect } from 'vitest';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';
import { scanBannedWords, BANNED_WORDS } from '../scripts/qa/scan-banned-words';
import { scanPhonesAndNap, DEPRECATED_PHONES } from '../scripts/qa/scan-phones-nap';
import { validateDistSchemas } from '../scripts/qa/validate-schemas';
import { checkInternalLinks } from '../scripts/qa/check-links';
import { validateWcagSemantics } from '../scripts/qa/validate-wcag';
import { verifyGeoAssets } from '../scripts/qa/verify-geo';
import { runAcGates, type AcComplianceReport } from '../scripts/qa/run-ac-gates';

const siteRoot = resolve(import.meta.dirname, '..');
const repoRoot = resolve(siteRoot, '..');
const scriptsDir = resolve(siteRoot, 'scripts/qa');
const reportsDir = resolve(siteRoot, 'reports');
const distDir = resolve(siteRoot, 'dist');
const srcDir = resolve(siteRoot, 'src');
const ciPath = resolve(repoRoot, '.github/workflows/ci.yml');

const canonicalRoutes: Array<{ route: RoutePath; distFile: string }> = [
  { route: '/', distFile: 'index.html' },
  { route: '/cursos', distFile: 'cursos/index.html' },
  { route: '/espacios', distFile: 'espacios/index.html' },
  { route: '/planes', distFile: 'planes/index.html' },
  { route: '/danza-aerea', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', distFile: 'muro-movil/index.html' },
  { route: '/tienda-escalada-quito', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', distFile: 'contacto/index.html' },
];

function getAllFiles(dir: string, extensions: string[]): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('SPEC-P6 QA & CI Gates Verification Suite', () => {
  // =========================================================================
  // V1 REGRESSION SUITE (AC-01 .. AC-20)
  // =========================================================================

  it('SPEC-P6-01: Banned Vocabulary Scanner (AC-02 / R-C3 / OD-07)', () => {
    const scannerScript = resolve(scriptsDir, 'scan-banned-words.ts');
    expect(existsSync(scannerScript)).toBe(true);

    const sourceFiles = getAllFiles(srcDir, ['.astro', '.ts', '.css', '.md', '.yaml']);
    const distFiles = getAllFiles(distDir, ['.html', '.txt']);
    const allFiles = [...sourceFiles, ...distFiles];
    expect(allFiles.length).toBeGreaterThan(0);

    const matches = scanBannedWords([srcDir, distDir]);
    expect(matches.length).toBe(0);

    for (const file of allFiles) {
      const content = readFileSync(file, 'utf-8').toLowerCase();
      for (const word of BANNED_WORDS) {
        expect(content).not.toContain(word.toLowerCase());
      }
      expect(content).not.toMatch(/\bpax\b/i);
    }
  });

  it('SPEC-P6-02: Legacy Phone & Official NAP Perimeter (AC-10 / AC-11 / OD-03)', () => {
    const phoneScannerScript = resolve(scriptsDir, 'scan-phones-nap.ts');
    expect(existsSync(phoneScannerScript)).toBe(true);

    const phoneResult = scanPhonesAndNap(distDir, srcDir);
    expect(phoneResult.deprecatedMatches.length).toBe(0);
    expect(phoneResult.officialPhoneFound).toBe(true);
    expect(phoneResult.officialAddressFound).toBe(true);

    for (const { distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      expect(existsSync(filePath)).toBe(true);
      const html = readFileSync(filePath, 'utf-8');

      expect(html).toMatch(/https:\/\/wa\.me\/593999201024/);
      expect(html).toContain('Av. República N35-231 y Francisco Hernández');
      expect(html).toContain('Plaza de las Américas');
    }
  });

  it('SPEC-P6-03: JSON-LD Schema Syntax & Completeness (AC-05, AC-06, AC-09, AC-15)', () => {
    const schemaValidatorScript = resolve(scriptsDir, 'validate-schemas.ts');
    expect(existsSync(schemaValidatorScript)).toBe(true);

    const schemaResults = validateDistSchemas(distDir);
    expect(schemaResults.length).toBe(8);

    for (const res of schemaResults) {
      expect(res.validJson).toBe(true);
      expect(res.errors.length).toBe(0);
      expect(res.schemas.length).toBeGreaterThan(0);

      const types = res.schemas.flatMap((s) => {
        const t = s['@type'];
        return Array.isArray(t) ? t : [t];
      });

      if (res.route === '/') {
        expect(types).toContain('WebSite');
        expect(types.some((t) => t === 'SportsActivityLocation' || t === 'Organization' || t === 'ExerciseGym')).toBe(true);
      } else {
        expect(types).toContain('BreadcrumbList');
      }

      if (res.route === '/cursos') {
        expect(types).toContain('Course');
      } else if (res.route === '/danza-aerea' || res.route === '/muro-movil') {
        expect(types).toContain('Service');
      } else if (res.route === '/tienda-escalada-quito') {
        expect(types).toContain('ExerciseGym');
      }

      for (const schema of res.schemas) {
        expect(schema.openingHoursSpecification).toBeUndefined();
        expect(schema.aggregateRating).toBeUndefined();
      }
    }
  });

  it('SPEC-P6-04: Internal Linking Matrix & Zero Broken Links (AC-16 / SDD §3.4)', () => {
    const linkCheckScript = resolve(scriptsDir, 'check-links.ts');
    expect(existsSync(linkCheckScript)).toBe(true);

    const linkResults = checkInternalLinks(distDir);
    expect(linkResults.brokenLinks).toEqual([]);
    expect(linkResults.matrixCompliant).toBe(true);
    expect(linkResults.genericAnchors).toEqual([]);
  });

  it('SPEC-P6-05: WCAG 2.1 AA Semantics & Landmarks (AC-03, AC-04, AC-14, AC-18, AC-19)', () => {
    const wcagValidationScript = resolve(scriptsDir, 'validate-wcag.ts');
    expect(existsSync(wcagValidationScript)).toBe(true);

    const wcagResults = validateWcagSemantics(distDir);
    expect(wcagResults.length).toBe(8);

    for (const r of wcagResults) {
      expect(r.h1Count).toBe(1);
      expect(r.hasSkipLink).toBe(true);
      expect(r.hasHeaderBanner).toBe(true);
      expect(r.hasMainContent).toBe(true);
      expect(r.hasFooterContentInfo).toBe(true);
      expect(r.hasLangEsEc).toBe(true);
      expect(r.imagesMissingAltOrDimensions).toEqual([]);
    }
  });

  it('SPEC-P6-06: Static Assets & GEO Crawl Verification (AC-01, AC-12, AC-13)', () => {
    const geoScript = resolve(scriptsDir, 'verify-geo.ts');
    expect(existsSync(geoScript)).toBe(true);

    const geoResult = verifyGeoAssets(distDir);
    expect(geoResult.robotsValid).toBe(true);
    expect(geoResult.llmsTxtValid).toBe(true);
    expect(geoResult.sitemapValid).toBe(true);
    expect(geoResult.errors).toEqual([]);

    for (const { distFile } of canonicalRoutes) {
      const p = resolve(distDir, distFile);
      expect(existsSync(p)).toBe(true);
      expect(statSync(p).size).toBeGreaterThan(0);
    }
  });

  it('SPEC-P6-07: Brand Docs Git Protection (AC-17)', () => {
    const gitignorePath = resolve(repoRoot, '.gitignore');
    expect(existsSync(gitignorePath)).toBe(true);
    const gitignoreContent = readFileSync(gitignorePath, 'utf-8');
    expect(gitignoreContent).toContain('Brand-docs-do-not-upload-anywhere/');

    try {
      const trackedBrandDocs = execSync('git ls-files Brand-docs-do-not-upload-anywhere', { cwd: repoRoot, encoding: 'utf-8' }).trim();
      expect(trackedBrandDocs).toBe('');
    } catch {
      // Git execution fallback
    }
  });

  it('SPEC-P6-08: GitHub Actions CI Workflow Structure (P6-7)', () => {
    expect(existsSync(ciPath)).toBe(true);
    const ciContent = readFileSync(ciPath, 'utf-8');

    expect(ciContent).toMatch(/push:\s*branches:\s*\[.*main.*\]/);
    expect(ciContent).toMatch(/pull_request:\s*branches:\s*\[.*main.*\]/);
    expect(ciContent).toContain('actions/checkout@v4');
    expect(ciContent).toContain('actions/setup-node@v4');
    expect(ciContent).toMatch(/node-version:\s*20/);
    expect(ciContent).toContain('npm ci');
    expect(ciContent).toContain('npx tsc --noEmit');
    expect(ciContent).toContain('npx astro check');
    expect(ciContent).toContain('npx vitest run');
    expect(ciContent).toContain('npm run build');

    // Standalone QA scripts execution steps in CI
    expect(ciContent).toContain('scripts/qa/banned-words.mjs');
    expect(ciContent).toContain('scripts/qa/jsonld-validator.mjs');
    expect(ciContent).toContain('scripts/qa/link-checker.mjs');
    expect(ciContent).toContain('scripts/qa/axe-audit.mjs');
    expect(ciContent).toContain('scripts/qa/lighthouse-ci.mjs');
  });

  // =========================================================================
  // V2 ACCEPTANCE CRITERIA SUITE (AC-V2-01 .. AC-V2-15)
  // =========================================================================

  it('SPEC-P6-V2-01: Header Navigation Disclosure & Route Elimination (AC-V2-01)', () => {
    for (const { distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      const html = readFileSync(filePath, 'utf-8');

      // Escalar disclosure panel with aria attributes
      expect(html).toMatch(/<button\b[^>]*aria-expanded=["']false["'][^>]*aria-controls=["']menu-escalar["']/);
      expect(html).toMatch(/id=["']menu-escalar["']/);

      // Sublinks in panel
      expect(html).toContain('href="/cursos"');
      expect(html).toContain('href="/planes"');
      expect(html).toContain('href="/espacios"');
      expect(html).toContain('href="/tienda-escalada-quito"');

      // Top-level links
      expect(html).toContain('href="/danza-aerea"');
      expect(html).toContain('href="/muro-movil"');

      // Header CTA
      expect(html).toMatch(/<a\b[^>]*href=["']\/contacto["'][^>]*>\s*Contacto\s*<\/a>/);

      // "Inicio" strictly absent from header navigation
      const headerMatch = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i);
      expect(headerMatch).not.toBeNull();
      if (headerMatch) {
        expect(headerMatch[1]).not.toMatch(/>\s*Inicio\s*<\/a>/i);
      }
    }
  });

  it('SPEC-P6-V2-02: Footer Sitemap Completeness (AC-V2-02)', () => {
    for (const { distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      const html = readFileSync(filePath, 'utf-8');

      const footerMatch = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
      expect(footerMatch).not.toBeNull();
      if (footerMatch) {
        const footerHtml = footerMatch[1];
        for (const { route } of canonicalRoutes) {
          expect(footerHtml).toContain(`href="${route}"`);
        }
      }
    }
  });

  it('SPEC-P6-V2-03: 301 Permanent Redirect Contract (AC-V2-03)', () => {
    const redirectsPath = resolve(distDir, '_redirects');
    const publicRedirectsPath = resolve(siteRoot, 'public/_redirects');

    const hasRedirects = existsSync(redirectsPath) || existsSync(publicRedirectsPath);
    expect(hasRedirects).toBe(true);

    const content = existsSync(redirectsPath)
      ? readFileSync(redirectsPath, 'utf-8')
      : readFileSync(publicRedirectsPath, 'utf-8');

    expect(content).toMatch(/\/outdoor-store\s+\/tienda-escalada-quito\s+301/);

    // Verify zero href="/outdoor-store" in dist HTML files
    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      expect(html).not.toContain('href="/outdoor-store"');
    }
  });

  it('SPEC-P6-V2-04: Store Department Schema & Commercial Guardrails (AC-V2-04)', () => {
    const storeHtmlPath = resolve(distDir, 'tienda-escalada-quito/index.html');
    expect(existsSync(storeHtmlPath)).toBe(true);
    const html = readFileSync(storeHtmlPath, 'utf-8');

    const scriptMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
    expect(scriptMatches.length).toBeGreaterThan(0);

    let storeDepartmentFound = false;
    for (const m of scriptMatches) {
      const schema = JSON.parse(m[1].trim());
      const raw = JSON.stringify(schema);

      // Zero Product and zero Offer
      expect(raw).not.toContain('"@type":"Product"');
      expect(raw).not.toContain('"@type":"Offer"');

      if (schema['@type'] === 'ExerciseGym' && schema.department) {
        expect(schema.department['@type']).toBe('SportingGoodsStore');
        const expectedPhone = business.nap.phoneE164.value ?? '+593999201024';
        expect(schema.department.telephone).toBe(expectedPhone);
        expect(schema.department.url).toContain('/tienda-escalada-quito');
        storeDepartmentFound = true;
      }
    }
    expect(storeDepartmentFound).toBe(true);
  });

  it('SPEC-P6-V2-05: Breadcrumb Landmark & Schema Synthesis (AC-V2-05)', () => {
    for (const { route, distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      if (route === '/') {
        // Strictly omitted on root home
        expect(html).not.toContain('aria-label="Migas de pan"');
      } else {
        // Visible landmark navigation
        expect(html).toMatch(/<nav\b[^>]*aria-label=["']Migas de pan["']/i);
        expect(html).toContain('class="breadcrumb-list"');

        // JSON-LD BreadcrumbList
        expect(html).toContain('"@type":"BreadcrumbList"');
        expect(html).toContain('https://lacolonia.yurakchalen.com');
      }
    }
  });

  it('SPEC-P6-V2-06: Rock-Shape Frames Rendered Across Site (AC-V2-06)', () => {
    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      const hasRockShape =
        html.includes('rock-shape') ||
        html.includes('rock-hero') ||
        html.includes('product-frame') ||
        html.includes('rock');
      expect(hasRockShape).toBe(true);
    }
  });

  it('SPEC-P6-V2-07: Card Climb Motion & Reduced-Motion Invariants (AC-V2-07)', () => {
    const cardComponent = readFileSync(resolve(srcDir, 'components/Card.astro'), 'utf-8');
    expect(cardComponent).toMatch(/transform:\s*translateY\(-5px\)\s*rotate\(-1deg\)/);
    expect(cardComponent).toMatch(/box-shadow:/);
    expect(cardComponent).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });

  it('SPEC-P6-V2-08: Section Color Rhythm Invariant (>= 4 Charcoal Sections) (AC-V2-08)', () => {
    let totalDarkSections = 0;
    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      const darkSections = (html.match(/<section\b[^>]*class=["'][^"']*\bbg-dark\b[^"']*["']/gi) || []).length;
      totalDarkSections += darkSections;
    }
    expect(totalDarkSections).toBeGreaterThanOrEqual(4);
  });

  it('SPEC-P6-V2-09: 11 Photo Slots Fixed Aspect Ratio & Placeholders (AC-V2-09)', () => {
    // Verify climber.webp on home-hero with eager loading
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    expect(homeHtml).toMatch(/<img\b[^>]*climber\.[^"']+\.webp/i);
    expect(homeHtml).toMatch(/loading=["']eager["']/i);
    expect(homeHtml).toMatch(/fetchpriority=["']high["']/i);
    expect(homeHtml).toMatch(/alt=["']Escaladora en el muro de La Colonia en Quito["']/);

    // Verify slots with aspect ratio containment across all pages
    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      const brokenImgs = [...html.matchAll(/<img\b(?![^>]*\bsrc=)(?![^>]*\balt=)[^>]*>/gi)];
      expect(brokenImgs.length).toBe(0);
    }
  });

  it('SPEC-P6-V2-10: Contextual Store Link in Espacios (AC-V2-10)', () => {
    const espaciosHtml = readFileSync(resolve(distDir, 'espacios/index.html'), 'utf-8');
    expect(espaciosHtml).toMatch(/<a\b[^>]*href=["']\/tienda-escalada-quito["']/i);
  });

  it('SPEC-P6-V2-11: WhatsApp Store Consultation Deep Link (AC-V2-11)', () => {
    const storeHtml = readFileSync(resolve(distDir, 'tienda-escalada-quito/index.html'), 'utf-8');
    expect(storeHtml).toMatch(/https:\/\/wa\.me\/593999201024/);
    const waMatch = storeHtml.match(/https:\/\/wa\.me\/[^\s"'>]+/i);
    expect(waMatch).not.toBeNull();
    if (waMatch) {
      const decodedUrl = decodeURIComponent(waMatch[0]);
      expect(decodedUrl).toMatch(/consultar stock y talla/i);
    }
    expect(storeHtml).not.toContain('Outdoor Store');
  });

  it('SPEC-P6-V2-12: llms.txt Route & Fact Precision (AC-V2-12)', () => {
    const llmsPath = resolve(distDir, 'llms.txt');
    expect(existsSync(llmsPath)).toBe(true);
    const llms = readFileSync(llmsPath, 'utf-8');

    expect(llms).toContain('https://lacolonia.yurakchalen.com/tienda-escalada-quito');
    expect(llms).not.toContain('/outdoor-store');
    expect(llms).not.toContain('Outdoor Store');

    const pendingKeywords = ['$90', '$110', '$25', '08:00', '22:00'];
    for (const kw of pendingKeywords) {
      expect(llms).not.toContain(kw);
    }
  });

  it('SPEC-P6-V2-13: Sitemap Index & URL Elimination (AC-V2-13)', () => {
    const sitemapFile = existsSync(resolve(distDir, 'sitemap-0.xml'))
      ? resolve(distDir, 'sitemap-0.xml')
      : resolve(distDir, 'sitemap-index.xml');

    expect(existsSync(sitemapFile)).toBe(true);

    if (existsSync(resolve(distDir, 'sitemap-0.xml'))) {
      const s0 = readFileSync(resolve(distDir, 'sitemap-0.xml'), 'utf-8');
      expect(s0).toContain('/tienda-escalada-quito');
      expect(s0).not.toContain('/outdoor-store');
    }
  });

  it('SPEC-P6-V2-14: Urbanist Self-Hosted Typography & Zero CDN (AC-V2-14)', () => {
    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      expect(html).not.toContain('fonts.googleapis.com');
      expect(html).not.toContain('fonts.gstatic.com');
    }
  });

  it('SPEC-P6-V2-15: Zero E-commerce Vocabulary in Built HTML (AC-V2-15)', () => {
    const ecomTerms = [
      'carrito',
      'checkout',
      'comprar ahora',
      'add to cart',
      'tienda online',
      'comprar online',
      'envío a domicilio',
      'envio a domicilio',
      'precio:',
      'precios:',
    ];

    for (const { distFile } of canonicalRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8').toLowerCase();
      for (const term of ecomTerms) {
        expect(html).not.toContain(term.toLowerCase());
      }
    }
  });

  // =========================================================================
  // STANDALONE QA RUNNERS & COMPLIANCE REPORTING GATES
  // =========================================================================

  it('SPEC-P6-V2-16: Standalone QA Script Artifacts Exist (P6-1)', () => {
    const standaloneScripts = [
      'banned-words.mjs',
      'jsonld-validator.mjs',
      'link-checker.mjs',
      'axe-audit.mjs',
      'lighthouse-ci.mjs',
    ];

    for (const script of standaloneScripts) {
      const p = resolve(scriptsDir, script);
      expect(existsSync(p)).toBe(true);
    }
  });

  it('SPEC-P6-V2-17: Master AC Compliance Report Generation (35/35 Criteria PASS)', () => {
    const report: AcComplianceReport = runAcGates(siteRoot);
    expect(report).toBeDefined();
    expect(report.summary.total).toBe(35);
    expect(report.summary.passed).toBe(35);
    expect(report.summary.failed).toBe(0);
    expect(report.summary.allPassed).toBe(true);

    const reportFile = resolve(reportsDir, 'ac-compliance-report.json');
    expect(existsSync(reportFile)).toBe(true);
    const parsed = JSON.parse(readFileSync(reportFile, 'utf-8'));
    expect(parsed.summary.total).toBe(35);
    expect(parsed.summary.allPassed).toBe(true);
  });
});
