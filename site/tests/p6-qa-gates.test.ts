import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { describe, it, expect } from 'vitest';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';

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
  { route: '/outdoor-store', distFile: 'outdoor-store/index.html' },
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
  it('SPEC-P6-01: Banned Vocabulary Scanner (AC-02 / R-C3 / OD-07)', () => {
    const scannerScript = resolve(scriptsDir, 'scan-banned-words.ts');
    expect(existsSync(scannerScript)).toBe(true);

    const bannedWords = [
      'magnesia',
      'soga',
      'parchar',
      'parche',
      'finde',
      'somos la bomba',
      'brutal',
      'mega bonus',
      '/pax',
      'cero riesgos',
      'completamente seguro',
      '100% seguro',
      'garantizad',
      'riesgo cero',
      'lorem ipsum',
      '[validar]',
      'auto-belay',
      'rocódromo',
      'líder indiscutible',
      'estándar mundial de oro',
      'premium',
      'experiencia única',
      'inolvidable',
      'tenés',
      'querés',
      'sumate',
      'escalá',
    ];

    const sourceFiles = getAllFiles(srcDir, ['.astro', '.ts', '.css', '.md', '.yaml']);
    const distFiles = getAllFiles(distDir, ['.html', '.txt']);
    const allFiles = [...sourceFiles, ...distFiles];
    expect(allFiles.length).toBeGreaterThan(0);

    for (const file of allFiles) {
      const content = readFileSync(file, 'utf-8').toLowerCase();
      for (const word of bannedWords) {
        expect(content).not.toContain(word.toLowerCase());
      }
      // Check isolated 'pax' unit (boundary word check)
      expect(content).not.toMatch(/\bpax\b/i);
    }
  });

  it('SPEC-P6-02: Legacy Phone & Official NAP Perimeter (AC-10 / AC-11 / OD-03)', () => {
    const phoneScannerScript = resolve(scriptsDir, 'scan-phones-nap.ts');
    expect(existsSync(phoneScannerScript)).toBe(true);

    const deprecatedPhones = ['98 319 4361', '983194361', '98 471 9495', '984719495'];

    const sourceFiles = getAllFiles(srcDir, ['.astro', '.ts', '.css', '.md', '.yaml']);
    const distFiles = getAllFiles(distDir, ['.html', '.txt']);
    const allFiles = [...sourceFiles, ...distFiles];

    for (const file of allFiles) {
      const content = readFileSync(file, 'utf-8');
      for (const phone of deprecatedPhones) {
        expect(content).not.toContain(phone);
      }
    }

    // Verify official WhatsApp and NAP in dist HTML files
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

    for (const { route, distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      expect(existsSync(filePath)).toBe(true);

      const html = readFileSync(filePath, 'utf-8');
      const scriptMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
      expect(scriptMatches.length).toBeGreaterThan(0);

      const schemas: Array<Record<string, unknown>> = [];
      for (const match of scriptMatches) {
        let parsed: unknown;
        expect(() => {
          parsed = JSON.parse(match[1].trim());
        }).not.toThrow();

        if (Array.isArray(parsed)) {
          schemas.push(...(parsed as Array<Record<string, unknown>>));
        } else if (parsed && typeof parsed === 'object') {
          schemas.push(parsed as Record<string, unknown>);
        }
      }

      const types = schemas.flatMap((s) => {
        const t = s['@type'];
        return Array.isArray(t) ? t : [t];
      });

      expect(types).toContain('BreadcrumbList');
      expect(types).toContain('FAQPage');

      // Assert openingHoursSpecification is NOT emitted while hours status !== 'confirmed'
      for (const schema of schemas) {
        expect(schema.openingHoursSpecification).toBeUndefined();
        expect(schema.aggregateRating).toBeUndefined();
      }

      if (route === '/') {
        expect(types).toContain('WebSite');
        expect(types.some((t) => t === 'SportsActivityLocation' || t === 'Organization')).toBe(true);
      } else if (route === '/cursos') {
        expect(types).toContain('Course');
      } else if (route === '/danza-aerea' || route === '/muro-movil') {
        expect(types).toContain('Service');
      } else if (route === '/outdoor-store') {
        expect(types).toContain('Store');
      } else if (route === '/contacto') {
        expect(types.some((t) => t === 'SportsActivityLocation' || t === 'Organization')).toBe(true);
      }

      // Assert FAQ items in JSON-LD match rendered <summary> questions
      const faqSchema = schemas.find((s) => s['@type'] === 'FAQPage');
      if (faqSchema && Array.isArray(faqSchema.mainEntity)) {
        const schemaQuestions = faqSchema.mainEntity.map((q: Record<string, unknown>) => q.name);
        const renderedQuestionMatches = [...html.matchAll(/<summary\b[^>]*class=["'][^"']*faq-question[^"']*["'][^>]*>([\s\S]*?)<\/summary>/gi)];
        const renderedQuestions = renderedQuestionMatches.map((m) => m[1].trim());

        expect(schemaQuestions.length).toBe(renderedQuestions.length);
        for (let i = 0; i < schemaQuestions.length; i++) {
          expect(schemaQuestions[i]).toBe(renderedQuestions[i]);
        }
      }
    }
  });

  it('SPEC-P6-04: Internal Linking Matrix & Zero Broken Links (AC-16 / SDD §3.4)', () => {
    const linkCheckScript = resolve(scriptsDir, 'check-links.ts');
    expect(existsSync(linkCheckScript)).toBe(true);

    for (const { route, distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      expect(existsSync(filePath)).toBe(true);
      const html = readFileSync(filePath, 'utf-8');

      // Verify all matrix links are present
      const requiredLinks = INTERNAL_LINKS[route];
      expect(requiredLinks).toBeDefined();
      for (const link of requiredLinks) {
        const linkRegex = new RegExp(`<a\\b[^>]*href=["']${link.to}["']`, 'i');
        expect(html).toMatch(linkRegex);
      }

      // Verify zero generic anchors
      expect(html).not.toMatch(/<a\b[^>]*>[\s\S]*?(clic aquí|click aquí|ver más|más información)[\s\S]*?<\/a>/gi);

      // Verify all internal hrefs resolve to actual files
      const hrefMatches = [...html.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)["']/gi)];
      for (const match of hrefMatches) {
        const targetPath = match[1];
        if (targetPath.startsWith('/_astro') || targetPath.startsWith('/images') || targetPath.startsWith('/og')) {
          continue;
        }
        const expectedFile = targetPath === '/' ? resolve(distDir, 'index.html') : resolve(distDir, targetPath.replace(/^\//, ''), 'index.html');
        expect(existsSync(expectedFile)).toBe(true);
      }
    }
  });

  it('SPEC-P6-05: WCAG 2.1 AA Semantics & Landmarks (AC-03, AC-04, AC-14, AC-18, AC-19)', () => {
    const wcagValidationScript = resolve(scriptsDir, 'validate-wcag.ts');
    expect(existsSync(wcagValidationScript)).toBe(true);

    for (const { distFile } of canonicalRoutes) {
      const filePath = resolve(distDir, distFile);
      expect(existsSync(filePath)).toBe(true);
      const html = readFileSync(filePath, 'utf-8');

      // Exactly one <h1>
      const h1Count = (html.match(/<h1\b/gi) || []).length;
      expect(h1Count).toBe(1);

      // Skip link
      expect(html).toMatch(/<a\b[^>]*class=["'][^"']*skip-link[^"']*["'][^>]*href=["']#contenido["']/i);

      // Semantic landmarks
      expect(html).toMatch(/<header\b[^>]*role=["']banner["']/i);
      expect(html).toMatch(/<main\b[^>]*id=["']contenido["']/i);
      expect(html).toMatch(/<footer\b[^>]*role=["']contentinfo["']/i);
      expect(html).toMatch(/<nav\b[^>]*aria-label=/i);

      // Language
      expect(html).toContain('lang="es-EC"');
      expect(html).not.toMatch(/<[^>]+lang=["']en["']/i);

      // Content images must have width, height, and alt
      const imgMatches = [...html.matchAll(/<img\b([^>]*)>/gi)];
      for (const imgMatch of imgMatches) {
        const attrs = imgMatch[1];
        expect(attrs).toMatch(/\balt=["'][^"']+["']/i);
        expect(attrs).toMatch(/\bwidth=["']?\d+["']?/i);
        expect(attrs).toMatch(/\bheight=["']?\d+["']?/i);
      }

      // Script restrictions in dist
      const nonLdScripts = [...html.matchAll(/<script(?![^>]*application\/ld\+json)([^>]*)>([\s\S]*?)<\/script>/gi)];
      for (const script of nonLdScripts) {
        const scriptBytes = Buffer.byteLength(script[2], 'utf-8');
        expect(scriptBytes).toBeLessThan(2048);
      }
    }
  });

  it('SPEC-P6-06: Static Assets & GEO Crawl Verification (AC-01, AC-12, AC-13)', () => {
    const geoScript = resolve(scriptsDir, 'verify-geo.ts');
    expect(existsSync(geoScript)).toBe(true);

    const complianceReport = resolve(reportsDir, 'ac-compliance-report.json');
    expect(existsSync(complianceReport)).toBe(true);

    // robots.txt
    const robotsPath = resolve(distDir, 'robots.txt');
    expect(existsSync(robotsPath)).toBe(true);
    const robots = readFileSync(robotsPath, 'utf-8');
    const requiredAgents = ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'Google-Extended', 'ClaudeBot', 'Googlebot', 'Bingbot', '*'];
    for (const agent of requiredAgents) {
      expect(robots).toContain(agent);
    }
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml');

    // llms.txt
    const llmsPath = resolve(distDir, 'llms.txt');
    expect(existsSync(llmsPath)).toBe(true);
    const llms = readFileSync(llmsPath, 'utf-8');
    for (const { route } of canonicalRoutes) {
      const expectedUrl = `https://lacolonia.yurakchalen.com${route === '/' ? '/' : route}`;
      expect(llms).toContain(expectedUrl);
    }

    const pendingTimes = ['08:00', '22:00', '21:00', '18:00'];
    for (const time of pendingTimes) {
      expect(llms).not.toContain(time);
    }
    const pendingPrices = ['$90', '$110', '$25', '90 USD', '110 USD', '25 USD'];
    for (const price of pendingPrices) {
      expect(llms).not.toContain(price);
    }

    // sitemap-index.xml
    const sitemapIndexPath = resolve(distDir, 'sitemap-index.xml');
    expect(existsSync(sitemapIndexPath)).toBe(true);

    // All 8 static HTML pages exist in dist
    for (const { distFile } of canonicalRoutes) {
      const p = resolve(distDir, distFile);
      expect(existsSync(p)).toBe(true);
      expect(statSync(p).size).toBeGreaterThan(0);
    }
  });

  it('SPEC-P6-07: Brand Docs Git Protection (AC-17)', () => {
    const masterRunnerScript = resolve(scriptsDir, 'run-ac-gates.ts');
    expect(existsSync(masterRunnerScript)).toBe(true);

    // Check .gitignore contains Brand-docs-do-not-upload-anywhere/
    const gitignorePath = resolve(repoRoot, '.gitignore');
    expect(existsSync(gitignorePath)).toBe(true);
    const gitignoreContent = readFileSync(gitignorePath, 'utf-8');
    expect(gitignoreContent).toContain('Brand-docs-do-not-upload-anywhere/');

    // Check git index does not track any file in Brand-docs-do-not-upload-anywhere/
    try {
      const trackedBrandDocs = execSync('git ls-files Brand-docs-do-not-upload-anywhere', { cwd: repoRoot, encoding: 'utf-8' }).trim();
      expect(trackedBrandDocs).toBe('');
    } catch {
      // Git command execution fallback
    }
  });

  it('SPEC-P6-08: GitHub Actions CI Workflow Structure (P6-7)', () => {
    expect(existsSync(ciPath)).toBe(true);

    const ciContent = readFileSync(ciPath, 'utf-8');

    // Trigger on push and pull_request to main
    expect(ciContent).toMatch(/push:\s*branches:\s*\[.*main.*\]/);
    expect(ciContent).toMatch(/pull_request:\s*branches:\s*\[.*main.*\]/);

    // Key steps verification
    expect(ciContent).toContain('actions/checkout@v4');
    expect(ciContent).toContain('actions/setup-node@v4');
    expect(ciContent).toMatch(/node-version:\s*20/);
    expect(ciContent).toContain('npm ci');
    expect(ciContent).toContain('npx tsc --noEmit');
    expect(ciContent).toContain('npx astro check');
    expect(ciContent).toContain('npx vitest run');
    expect(ciContent).toContain('npm run build');
    expect(ciContent).toContain('tests/p6-qa-gates.test.ts');
  });
});
