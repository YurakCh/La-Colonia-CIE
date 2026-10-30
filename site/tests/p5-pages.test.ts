import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { describe, it, expect, beforeAll } from 'vitest';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';

const siteRoot = resolve(import.meta.dirname, '..');
const pagesDir = resolve(siteRoot, 'src/pages');
const distDir = resolve(siteRoot, 'dist');
const siteUrl = 'https://lacolonia.yurakchalen.com';

interface RouteDefinition {
  route: RoutePath;
  slug: string;
  file: string;
  distFile: string;
}

const routes: RouteDefinition[] = [
  { route: '/', slug: 'index', file: 'index.astro', distFile: 'index.html' },
  { route: '/cursos', slug: 'cursos', file: 'cursos.astro', distFile: 'cursos/index.html' },
  { route: '/espacios', slug: 'espacios', file: 'espacios.astro', distFile: 'espacios/index.html' },
  { route: '/planes', slug: 'planes', file: 'planes.astro', distFile: 'planes/index.html' },
  { route: '/danza-aerea', slug: 'danza-aerea', file: 'danza-aerea.astro', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', slug: 'muro-movil', file: 'muro-movil.astro', distFile: 'muro-movil/index.html' },
  { route: '/outdoor-store', slug: 'outdoor-store', file: 'outdoor-store.astro', distFile: 'outdoor-store/index.html' },
  { route: '/contacto', slug: 'contacto', file: 'contacto.astro', distFile: 'contacto/index.html' },
];

describe('SPEC-P5 Page Assembly Verification Suite', () => {
  beforeAll(() => {
    try {
      execSync('npx astro build', { cwd: siteRoot, stdio: 'pipe', timeout: 25000 });
    } catch {
      // Build may fail or be incomplete in pure RED phase prior to page assembly
    }
  }, 30000);

  it('SPEC-P5-01: Page Route Files Existence & Source Structure', () => {
    for (const { slug, file } of routes) {
      const pagePath = resolve(pagesDir, file);
      expect(existsSync(pagePath)).toBe(true);

      const content = readFileSync(pagePath, 'utf-8');
      expect(content).toMatch(/import\s+BaseLayout\s+from\s+['"]\.\.\/layouts\/BaseLayout\.astro['"]/);
      expect(content).toMatch(/import\s+SeoHead\s+from\s+['"]\.\.\/components\/SeoHead\.astro['"]/);
      expect(content).toMatch(/import\s+Header\s+from\s+['"]\.\.\/components\/Header\.astro['"]/);
      expect(content).toMatch(/import\s+Footer\s+from\s+['"]\.\.\/components\/Footer\.astro['"]/);
      expect(content).toMatch(/import\s+{[^}]*getEntry[^}]*}\s+from\s+['"]astro:content['"]/);
      expect(content).toMatch(new RegExp(`getEntry\\(\\s*['"]pages['"]\\s*,\\s*['"]${slug}['"]\\s*\\)`));
      expect(content).toMatch(new RegExp(`getEntry\\(\\s*['"]faq['"]\\s*,\\s*['"]${slug}['"]\\s*\\)`));
      expect(content).toMatch(/import\s+{[^}]*INTERNAL_LINKS[^}]*}\s+from\s+['"]\.\.\/data\/links['"]/);
    }
  });

  it('SPEC-P5-02: Clean Static Build Execution & HTML Output', () => {
    for (const { distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      const stat = statSync(outPath);
      expect(stat.size).toBeGreaterThan(0);
    }
  });

  it('SPEC-P5-03: Single H1, Meta Description & Canonical Integrity (WCAG A-02, AC-14)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');

      // Exactly one <h1>
      const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi);
      expect(h1Matches).toBeDefined();
      expect(h1Matches).toHaveLength(1);

      // Meta description 120-160 chars
      const metaMatch =
        html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
        html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
      expect(metaMatch).not.toBeNull();
      const desc = metaMatch![1];
      expect(desc.length).toBeGreaterThanOrEqual(120);
      expect(desc.length).toBeLessThanOrEqual(160);

      // Canonical URL
      const canonicalMatch =
        html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i) ||
        html.match(/<link\s+href=["']([^"']+)["']\s+rel=["']canonical["']/i);
      expect(canonicalMatch).not.toBeNull();
      const expectedCanonical = route === '/' ? `${siteUrl}/` : `${siteUrl}${route}`;
      expect(canonicalMatch![1].replace(/\/+$/, route === '/' ? '/' : '')).toBe(
        expectedCanonical.replace(/\/+$/, route === '/' ? '/' : '')
      );

      // Language tag
      expect(html).toContain('lang="es-EC"');
    }
  });

  it('SPEC-P5-04: JSON-LD Schema Validation per Route (AC-05, AC-06, AC-09, AC-15)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');
      const scriptMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
      expect(scriptMatches.length).toBeGreaterThan(0);

      const schemas: Array<Record<string, unknown>> = [];
      for (const m of scriptMatches) {
        const parsed = JSON.parse(m[1].trim());
        if (Array.isArray(parsed)) {
          schemas.push(...parsed);
        } else {
          schemas.push(parsed);
        }
      }

      const types = schemas.flatMap((s) => {
        const t = s['@type'];
        return Array.isArray(t) ? t : [t];
      });

      // All pages contain BreadcrumbList and FAQPage
      expect(types).toContain('BreadcrumbList');
      expect(types).toContain('FAQPage');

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
    }
  });

  it('SPEC-P5-05: Layout Landmark, Brand Slogan & NAP Invariants (AC-03, AC-11, R-C5)', () => {
    for (const { distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');
      expect(html).toMatch(/<header\b[^>]*role=["']banner["']/i);
      expect(html).toMatch(/<main\b[^>]*id=["']contenido["']/i);
      expect(html).toMatch(/<footer\b[^>]*role=["']contentinfo["']/i);
      expect(html).toMatch(/<a\b[^>]*href=["']#contenido["']/i);

      // Slogan
      expect(html).toContain('VIVE');
      expect(html).toContain('RESPIRA');
      expect(html).toContain('ESCALA');
      expect(html).toContain('REPITE');

      // NAP
      expect(html).toContain('Av. República N35-231 y Francisco Hernández');
      expect(html).toContain('frente a Plaza de las Américas');
    }
  });

  it('SPEC-P5-06: Persistent Conversion CTAs & Official WhatsApp (AC-10)', () => {
    for (const { distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');
      expect(html).toMatch(/https:\/\/wa\.me\/593999201024/i);
      expect(html).toMatch(/variant-fab|whatsapp-fab|fab\b/i);
      expect(html).toMatch(/Escríbenos por WhatsApp|abre WhatsApp/i);
    }
  });

  it('SPEC-P5-07: Component Integration & Conditional Safety Gate (R-D5 / AC-07 / AC-08)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');
      expect(html).toMatch(/<details\b[^>]*class=["'][^"']*faq-item[^"']*["']/i);
      expect(html).toMatch(/<summary\b[^>]*class=["'][^"']*faq-question[^"']*["']/i);
      expect(html).toMatch(/<aside\b[^>]*class=["'][^"']*fact-block[^"']*["']/i);

      if (route === '/espacios') {
        // Critical AC-07 check: zero occurrences of "Equipo y seguridad"
        expect(html).not.toContain('Equipo y seguridad');
      }
    }
  });

  it('SPEC-P5-08: Internal Linking Matrix Compliance (SDD §3.4 / AC-16)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);

      const html = readFileSync(outPath, 'utf-8');
      const requiredLinks = INTERNAL_LINKS[route];
      expect(requiredLinks).toBeDefined();

      for (const link of requiredLinks) {
        const linkRegex = new RegExp(`<a\\b[^>]*href=["']${link.to}["']`, 'i');
        expect(html).toMatch(linkRegex);
      }

      // Zero generic anchor text
      expect(html).not.toMatch(/<a\b[^>]*>[\s\S]*?(clic aquí|click aquí|ver más|más información)[\s\S]*?<\/a>/gi);
    }
  });

  it('SPEC-P5-09: Banned Vocabulary & Legacy Phone Perimeter (R-C3 / OD-07 / AC-02 / AC-10)', () => {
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
    ];
    const bannedPhones = ['98 319 4361', '98 471 9495', '983194361', '984719495'];

    for (const { file, distFile } of routes) {
      const pagePath = resolve(pagesDir, file);
      expect(existsSync(pagePath)).toBe(true);
      const astroContent = readFileSync(pagePath, 'utf-8').toLowerCase();

      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      const htmlContent = readFileSync(outPath, 'utf-8').toLowerCase();

      for (const word of bannedWords) {
        expect(astroContent).not.toContain(word.toLowerCase());
        expect(htmlContent).not.toContain(word.toLowerCase());
      }

      for (const phone of bannedPhones) {
        expect(astroContent).not.toContain(phone);
        expect(htmlContent).not.toContain(phone);
      }
    }
  });

  it('SPEC-P5-10: GEO Crawl Assets Invariance (AC-12 / AC-13)', () => {
    const robotsPath = resolve(distDir, 'robots.txt');
    expect(existsSync(robotsPath)).toBe(true);
    const robots = readFileSync(robotsPath, 'utf-8');
    const requiredAgents = [
      'GPTBot',
      'OAI-SearchBot',
      'PerplexityBot',
      'Google-Extended',
      'ClaudeBot',
      'Googlebot',
      'Bingbot',
      '*',
    ];
    for (const agent of requiredAgents) {
      expect(robots).toContain(agent);
    }
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml');

    const llmsPath = resolve(distDir, 'llms.txt');
    expect(existsSync(llmsPath)).toBe(true);
    const llms = readFileSync(llmsPath, 'utf-8');
    for (const { route } of routes) {
      const expectedUrl = `${siteUrl}${route === '/' ? '/' : route}`;
      expect(llms).toContain(expectedUrl);
    }
    expect(llms).toContain('La Colonia Centro Integral de Escalada');
    expect(llms).toContain('+593999201024');

    const pendingTimes = ['08:00', '22:00', '21:00', '18:00'];
    for (const time of pendingTimes) {
      expect(llms).not.toContain(time);
    }
    const pendingPrices = ['$90', '$110', '$25', '90 USD', '110 USD', '25 USD'];
    for (const price of pendingPrices) {
      expect(llms).not.toContain(price);
    }

    const sitemapPath = resolve(distDir, 'sitemap-0.xml');
    expect(existsSync(sitemapPath)).toBe(true);
    const sitemap = readFileSync(sitemapPath, 'utf-8');
    for (const { route } of routes) {
      const locUrl = `${siteUrl}${route === '/' ? '/' : route}`;
      expect(sitemap).toContain(locUrl);
    }
  });
});
