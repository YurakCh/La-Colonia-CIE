import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { describe, it, expect, beforeAll } from 'vitest';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';
import { PHOTO_SLOTS } from '../src/data/photo-slots';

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
  { route: '/tienda-escalada-quito', slug: 'tienda-escalada-quito', file: 'tienda-escalada-quito.astro', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', slug: 'contacto', file: 'contacto.astro', distFile: 'contacto/index.html' },
];

describe('Sprint v3 Wave 1: Package V3-P1 Visual Soul & Components Verification Suite', () => {
  beforeAll(() => {
    try {
      execSync('npx astro build', { cwd: siteRoot, stdio: 'pipe', timeout: 35000 });
    } catch {
      // Build may fail or be incomplete in pure RED phase prior to page assembly implementation
    }
  }, 40000);

  // =========================================================================
  // CORE CONTRACTS REGRESSION (AC-VR-REG)
  // =========================================================================

  it('SPEC-P5-V3-00-A: Route Files Existence & Route Rename (OD-10)', () => {
    const legacyPath = resolve(pagesDir, 'outdoor-store.astro');
    expect(existsSync(legacyPath)).toBe(false);

    for (const { slug, file, route } of routes) {
      const pagePath = resolve(pagesDir, file);
      expect(existsSync(pagePath)).toBe(true);
      if (!existsSync(pagePath)) continue;

      const content = readFileSync(pagePath, 'utf-8');
      expect(content).toMatch(/import\s+BaseLayout\s+from\s+['"]\.\.\/layouts\/BaseLayout\.astro['"]/);
      expect(content).toMatch(/import\s+SeoHead\s+from\s+['"]\.\.\/components\/SeoHead\.astro['"]/);
      expect(content).toMatch(/import\s+Header\s+from\s+['"]\.\.\/components\/Header\.astro['"]/);
      expect(content).toMatch(/import\s+Footer\s+from\s+['"]\.\.\/components\/Footer\.astro['"]/);
      expect(content).toMatch(/import\s+{[^}]*getEntry[^}]*}\s+from\s+['"]astro:content['"]/);
      expect(content).toMatch(new RegExp(`getEntry\\(\\s*['"]pages['"]\\s*,\\s*['"]${slug}['"]\\s*\\)`));
      expect(content).toMatch(new RegExp(`getEntry\\(\\s*['"]faq['"]\\s*,\\s*['"]${slug}['"]\\s*\\)`));
      expect(content).toMatch(/import\s+{[^}]*INTERNAL_LINKS[^}]*}\s+from\s+['"]\.\.\/data\/links['"]/);

      if (route !== '/') {
        expect(content).toMatch(/import\s+Breadcrumb\s+from\s+['"]\.\.\/components\/Breadcrumb\.astro['"]/);
      }
    }
  });

  it('SPEC-P5-V3-00-B: Clean Static Build Output & Output Exclusions (OD-10)', () => {
    const legacyDist = resolve(distDir, 'outdoor-store/index.html');
    expect(existsSync(legacyDist)).toBe(false);

    for (const { distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      if (!existsSync(outPath)) continue;
      const stat = statSync(outPath);
      expect(stat.size).toBeGreaterThan(0);
    }
  });

  it('SPEC-P5-V3-00-C: Single H1, Meta Description & Canonical Integrity (WCAG A-02, AC-14)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      if (!existsSync(outPath)) continue;

      const html = readFileSync(outPath, 'utf-8');

      // Exactly one <h1>
      const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi);
      expect(h1Matches).toBeDefined();
      expect(h1Matches).toHaveLength(1);

      // Meta description 120-160 chars
      const metaMatch =
        html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
        html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']description["']/i);
      expect(metaMatch).toBeDefined();
      if (metaMatch) {
        const descLength = metaMatch[1].length;
        expect(descLength).toBeGreaterThanOrEqual(120);
        expect(descLength).toBeLessThanOrEqual(160);
      }

      // Canonical link
      const canonicalMatch =
        html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i) ||
        html.match(/<link\s+href=["']([^"']+)["']\s+rel=["']canonical["']/i);
      expect(canonicalMatch).toBeDefined();
      if (canonicalMatch) {
        const expectedCanonical = `${siteUrl}${route === '/' ? '/' : route}`;
        expect(canonicalMatch[1]).toBe(expectedCanonical);
      }
    }
  });

  it('SPEC-P5-V3-00-D: JSON-LD Schema Contracts & Store Department (AC-05, AC-V2-04)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      if (!existsSync(outPath)) continue;

      const html = readFileSync(outPath, 'utf-8');
      const ldMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
      expect(ldMatches.length).toBeGreaterThan(0);

      const parsedSchemas = ldMatches.map((m) => JSON.parse(m[1]));
      for (const s of parsedSchemas) {
        expect(s['@context']).toBe('https://schema.org');
        expect(s.openingHoursSpecification).toBeUndefined();
      }

      if (route === '/tienda-escalada-quito') {
        const gymSchema = parsedSchemas.find((s) => s['@type'] === 'ExerciseGym');
        expect(gymSchema).toBeDefined();
        expect(gymSchema.department).toBeDefined();
        expect(gymSchema.department['@type']).toBe('SportingGoodsStore');

        const raw = JSON.stringify(parsedSchemas);
        expect(raw).not.toContain('"@type":"Product"');
        expect(raw).not.toContain('"@type":"Offer"');
      }
    }
  });

  it('SPEC-P5-V3-00-E: Visible Breadcrumb Landmark on 7 Subroutes (AC-V2-05)', () => {
    for (const { route, distFile } of routes) {
      const outPath = resolve(distDir, distFile);
      expect(existsSync(outPath)).toBe(true);
      if (!existsSync(outPath)) continue;

      const html = readFileSync(outPath, 'utf-8');
      if (route === '/') {
        expect(html).not.toMatch(/<nav\b[^>]*aria-label=["']Migas de pan["']/i);
      } else {
        expect(html).toMatch(/<nav\b[^>]*aria-label=["']Migas de pan["']/i);
      }
    }
  });

  // =========================================================================
  // V3 VISUAL SOUL CRITERIA (AC-VR-01 .. AC-VR-09)
  // =========================================================================

  it('SPEC-P5-V3-01: Home Hero Headline, Subtitle, 2 Buttons & Rock Photo (AC-VR-01)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Headline: Escala, juega, conecta (with breaks or in h1)
    expect(homeHtml).toMatch(/<h1\b[^>]*>[\s\S]*?Escala[\s\S]*?juega[\s\S]*?conecta[\s\S]*?<\/h1>/i);

    // 2. Subtitle copy from wireframe
    expect(homeHtml).toContain('El centro de escalada y boulder con más vibra de Quito');
    expect(homeHtml).toContain('Ven a desafiar la gravedad con nosotros');

    // 3. Organic semantic descriptor
    expect(homeHtml).toContain('Centro Integral de Escalada en Quito');

    // 4. Two action buttons
    expect(homeHtml).toMatch(/<a\b[^>]*href=["']\/planes["'][^>]*>[\s\S]*?Ver Promos[\s\S]*?<\/a>/i);
    expect(homeHtml).toMatch(/<a\b[^>]*href=["']\/cursos["'][^>]*>[\s\S]*?Empieza a Escalar[\s\S]*?<\/a>/i);

    // 5. Rock-shape photo container holding eager climber image
    expect(homeHtml).toMatch(/class=["'][^"']*rock-shape[^"']*hero-media[^"']*["']|class=["'][^"']*hero-media[^"']*rock-shape[^"']*["']/);
    expect(homeHtml).toMatch(/<img\b[^>]*climber\.[^"']+\.webp/i);
    expect(homeHtml).toMatch(/loading=["']eager["']/i);
  });

  it('SPEC-P5-V3-02: Lema Band with Isotipo Line Light and Mantra (AC-VR-02)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Lema band section
    expect(homeHtml).toMatch(/<section\b[^>]*class=["'][^"']*lema-band[^"']*["']/i);

    // 2. Isotipo line light svg asset
    expect(homeHtml).toMatch(/isotipo-line-light\.svg/i);

    // 3. Mantra text in rhythmic structure
    expect(homeHtml).toContain('Vive');
    expect(homeHtml).toContain('Respira');
    expect(homeHtml).toContain('Escala');
    expect(homeHtml).toContain('Repite');
    expect(homeHtml).toMatch(/Vive\s*·\s*Respira\s*·\s*Escala\s*·\s*Repite|<span\b[^>]*>Vive<\/span>[\s\S]*?<span\b[^>]*>Respira<\/span>[\s\S]*?<span\b[^>]*>Escala<\/span>[\s\S]*?<span\b[^>]*>Repite<\/span>/i);
  });

  it('SPEC-P5-V3-03: Bg-Yellow Section with "¿Por qué somos la bomba?" & 3 Cards (AC-VR-03)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Section with bg-yellow
    expect(homeHtml).toMatch(/<section\b[^>]*class=["'][^"']*\bbg-yellow\b[^"']*["']/i);

    // 2. Heading
    expect(homeHtml).toMatch(/¿Por qué somos la bomba\?/i);

    // 3. Three personality cards
    expect(homeHtml).toContain('Muros para todos');
    expect(homeHtml).toContain('Desde el primerizo tembloroso hasta el experto escalador');

    expect(homeHtml).toContain('Comunidad brutal');
    expect(homeHtml).toContain('No solo vienes a sudar, vienes a parchar');

    expect(homeHtml).toContain('Equipazo Petzl');
    expect(homeHtml).toContain('te prestamos todo el equipo Petzl');
  });

  it('SPEC-P5-V3-04: Plan Preview on Home with $7.50 and $5.00 Price Tags (AC-VR-04)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // Heading
    expect(homeHtml).toContain('Un vistazo a nuestros planes');

    // Pase Diario Libre with $7.50
    expect(homeHtml).toContain('Pase Diario Libre');
    expect(homeHtml).toMatch(/class=["'][^"']*price-tag[^"']*["'][^>]*>\s*\$7\.50/);

    // Viernes de Escalada with $5.00 in bg-dark
    expect(homeHtml).toContain('Viernes de Escalada');
    expect(homeHtml).toMatch(/class=["'][^"']*price-tag[^"']*["'][^>]*>\s*\$5\.00/);
    expect(homeHtml).toMatch(/<article\b[^>]*class=["'][^"']*\bbg-dark\b[^"']*["']/);
  });

  it('SPEC-P5-V3-05: Mascot Section on Home with mascota.svg & Yellow Background (AC-VR-05)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // Mascot asset reference
    expect(homeHtml).toMatch(/mascota\.svg/i);

    // Mascot section with yellow styling
    expect(homeHtml).toMatch(/class=["'][^"']*(mascot-close|bg-yellow)[^"']*["']/i);

    // Mascot copy
    expect(homeHtml).toContain('La colonia te espera');
    expect(homeHtml).toContain('Reserva tu pase');
  });

  it('SPEC-P5-V3-06: Header APG Disclosure Retention Across All Pages (AC-VR-06)', () => {
    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      expect(html).toMatch(/<button\b[^>]*aria-controls=["']menu-escalar["']/i);
      expect(html).toContain('href="/cursos"');
      expect(html).toContain('href="/planes"');
      expect(html).toContain('href="/espacios"');
      expect(html).toContain('href="/tienda-escalada-quito"');
      expect(html).toContain('href="/contacto"');
    }
  });

  it('SPEC-P5-V3-07: Footer Sitemap in 2 Balanced Columns (4 and 4 Links) (AC-VR-07)', () => {
    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      // Footer contains all 8 routes
      for (const { route } of routes) {
        expect(html).toContain(`href="${route}"`);
      }

      // Footer sitemap structured in 2-column grid
      expect(html).toMatch(/class=["'][^"']*footer-sitemap-(grid|cols|2col)[^"']*["']|<div\b[^>]*class=["'][^"']*sitemap-col[^"']*["']/);
    }
  });

  it('SPEC-P5-V3-08: Footer Official Author Craft Signature to Yurak Chalen (AC-VR-08)', () => {
    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      // Signature link to https://yurakchalen.com
      expect(html).toMatch(/href=["']https:\/\/yurakchalen\.com["']/i);
      expect(html).toMatch(/Diseñado\s+(para\s+ti\s+)?por[\s\S]*?Yurak\s+Chalen/i);
    }
  });

  it('SPEC-P5-V3-09: Alternating Section Backgrounds Across All 8 Pages (AC-VR-09)', () => {
    for (const { distFile, route } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      // Every page has background rhythm classes
      const hasBackgroundColors =
        html.includes('bg-dark') ||
        html.includes('bg-yellow') ||
        html.includes('bg-alt') ||
        html.includes('lema-band');

      expect(hasBackgroundColors).toBe(true);
    }
  });

  it('SPEC-P5-V3-10: Dialect & E-commerce Perimeter Invariance (OD-06, OD-07, AC-02, AC-10)', () => {
    const forbiddenDialect = ['tenés', 'querés', 'sumate', 'escalá', 'magnesia', 'soga', 'rocódromo'];
    const forbiddenSafety = ['cero riesgos', 'completamente seguro', '100% seguro', 'garantizad', 'riesgo cero'];
    const forbiddenEcom = ['carrito', 'checkout', 'comprar ahora', 'añadir al carrito', 'add to cart', 'tienda online'];
    const forbiddenPhones = ['98 319 4361', '98 471 9495', '983194361', '984719495'];

    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8').toLowerCase();
      for (const term of [...forbiddenDialect, ...forbiddenSafety, ...forbiddenEcom]) {
        expect(html).not.toContain(term.toLowerCase());
      }
      for (const phone of forbiddenPhones) {
        expect(html).not.toContain(phone);
      }
    }
  });
});
