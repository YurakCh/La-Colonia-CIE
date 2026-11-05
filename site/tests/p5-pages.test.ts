import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { business } from '../src/data/business';
import { INTERNAL_LINKS, type RoutePath } from '../src/data/links';
import { PHOTO_SLOTS } from '../src/data/photo-slots';

const siteRoot = resolve(__dirname, '..');
const distDir = resolve(siteRoot, 'dist');
const pagesDir = resolve(siteRoot, 'src/pages');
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

describe('Sprint v3 Wave 1.1: Package V3-P1.1 Copy Integration & Banned Word Purge Suite', () => {
  beforeAll(() => {
    try {
      execSync('npx astro build', { cwd: siteRoot, stdio: 'pipe', timeout: 35000 });
    } catch {
      // Build may fail or be incomplete prior to executor implementation
    }
  }, 40000);

  // =========================================================================
  // CORE CONTRACTS REGRESSION (AC-VR-REG)
  // =========================================================================

  it('SPEC-P5-V3-00-A: Route Files Existence & Route Rename (OD-10)', () => {
    const legacyPath = resolve(pagesDir, 'outdoor-store.astro');
    expect(existsSync(legacyPath)).toBe(false);

    for (const { file, slug, route } of routes) {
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
  // WAVE 1.1 HOTFIX: VISUAL & COPY INTEGRATION CRITERIA (AC-HF-01 .. 07, A1..A10)
  // =========================================================================

  it('SPEC-P5-V3-01: Home Hero Headline, Place Subtitle & 2 Buttons (AC-VR-01, AC-HF-02, A1)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Headline: Escala, juega, conecta (with breaks or in h1)
    expect(homeHtml).toMatch(/<h1\b[^>]*>[\s\S]*?Escala[\s\S]*?juega[\s\S]*?conecta[\s\S]*?<\/h1>/i);

    // 2. Subtitle carries place + descriptor (A1: Not crammed with all 5 facts)
    expect(homeHtml).toContain('Escalada en Quito');
    expect(homeHtml).toContain('frente a Plaza de las Américas');
    expect(homeHtml).toContain('Centro Integral de Escalada');

    // Hero section must NOT contain crammed climbing facts (distributed to .why-us per A1)
    const heroMatch = homeHtml.match(/<section\b[^>]*class=["'][^"']*hero[^"']*["'][\s\S]*?<\/section>/i);
    expect(heroMatch).toBeDefined();
    if (heroMatch) {
      expect(heroMatch[0]).not.toMatch(/18\s*m|autoaseguro/i);
    }

    // 3. Two action buttons
    expect(homeHtml).toMatch(/<a\b[^>]*href=["']\/planes["'][^>]*>[\s\S]*?Ver Promos[\s\S]*?<\/a>/i);
    expect(homeHtml).toMatch(/<a\b[^>]*href=["']\/cursos["'][^>]*>[\s\S]*?Empieza a Escalar[\s\S]*?<\/a>/i);

    // 4. Rock-shape photo container holding eager climber image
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

  it('SPEC-P5-V3-03: Bg-Yellow Section "¿Por qué La Colonia?" & Fused Facts (AC-VR-03, AC-HF-03, A1, A2, A3, A6)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Section with bg-yellow
    expect(homeHtml).toMatch(/<section\b[^>]*class=["'][^"']*\bbg-yellow\b[^"']*["']/i);

    // 2. Heading is ¿Por qué La Colonia? (NEVER somos la bomba)
    expect(homeHtml).toMatch(/¿Por qué (escalar en )?La Colonia\?/i);
    expect(homeHtml).not.toContain('somos la bomba');

    // 3. Card 1: Muros para todos integrates 18m cuerda, autoaseguro, and boulder (A1)
    expect(homeHtml).toContain('Muros para todos');
    expect(homeHtml).toMatch(/18\s*m|18\s*metros/i);
    expect(homeHtml).toContain('autoaseguro');
    expect(homeHtml).toContain('boulder');

    // 4. Card 2: Comunidad de verdad (A3, A6: zero brutal, zero parchar, zero parrillada los lunes)
    expect(homeHtml).toMatch(/Comunidad de verdad|Aquí nadie escala solo/i);
    expect(homeHtml).not.toContain('Comunidad brutal');
    expect(homeHtml).not.toContain('parchar');
    expect(homeHtml).not.toContain('parrillada los lunes');
    expect(homeHtml).toMatch(/compartir|hacer panas|equipo/i);

    // 5. Card 3: Equipazo Petzl qualified to courses only (A2)
    expect(homeHtml).toContain('Equipazo Petzl');
    expect(homeHtml).toMatch(/equipo Petzl certificado en cursos/i);
    expect(homeHtml).not.toContain('te prestamos todo el equipo Petzl para que no gastes');
  });

  it('SPEC-P5-V3-04: Plan Preview on Home with Zero Hardcoded Prices & Clean Copy (AC-VR-04, A4, A8)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // Heading
    expect(homeHtml).toContain('Un vistazo a nuestros planes');

    // Pase Diario Libre
    expect(homeHtml).toContain('Pase Diario Libre');

    // Viernes de Escalada with fin de semana + reto con premio (A4: no finde, no premio sorpresa)
    expect(homeHtml).toContain('Viernes de Escalada');
    expect(homeHtml).toMatch(/<article\b[^>]*class=["'][^"']*\bbg-dark\b[^"']*["']/);
    expect(homeHtml).toContain('fin de semana');
    expect(homeHtml).toContain('reto con premio');
    expect(homeHtml).not.toContain('finde');
    expect(homeHtml).not.toContain('premio sorpresa');

    // A8: Zero hardcoded unconfirmed prices ($7.50 / $5.00 in price-tag not hardcoded without confirmed status)
    expect(homeHtml).not.toMatch(/class=["'][^"']*price-tag[^"']*["'][^>]*>\s*\$7/);
    expect(homeHtml).not.toMatch(/class=["'][^"']*price-tag[^"']*["'][^>]*>\s*\$5/);
    expect(homeHtml).not.toContain('Viernes de Escalada a $5');

    const indexSource = readFileSync(resolve(pagesDir, 'index.astro'), 'utf-8');
    expect(indexSource).not.toMatch(/\$7\.50/);
    expect(indexSource).not.toMatch(/\$5\.00/);
    expect(indexSource).not.toMatch(/price-tag/);
  });

  it('SPEC-P5-V3-05: Mascot Section with Brand Mantra Echo (AC-VR-05, A5)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // Mascot asset reference
    expect(homeHtml).toMatch(/mascota\.svg/i);

    // Mascot section with yellow styling
    expect(homeHtml).toMatch(/class=["'][^"']*(mascot-close|bg-yellow)[^"']*["']/i);

    // Mascot copy
    expect(homeHtml).toContain('La colonia te espera');
    expect(homeHtml).toContain('Reserva tu pase');

    // A5: Echoes brand mantra, zero parchar
    expect(homeHtml).toMatch(/Vive,\s*respira,\s*escala,\s*repite/i);
    expect(homeHtml).toContain('El cupo se aparta por WhatsApp');
    expect(homeHtml).not.toContain('parchar');
  });

  it('SPEC-P5-V3-HF-01: Visual Hierarchy: Mascot as Page Finale & Styled FAQ Preceding (AC-HF-01, AC-HF-05, A7)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. NO raw page-content dump
    expect(homeHtml).not.toMatch(/<div\b[^>]*class=["'][^"']*page-content[^"']*["']/);
    expect(homeHtml).not.toContain('Explora más de La Colonia');
    expect(homeHtml).not.toMatch(/class=["'][^"']*fact-block[^"']*["']/);

    const indexSource = readFileSync(resolve(pagesDir, 'index.astro'), 'utf-8');
    expect(indexSource).not.toMatch(/<FactBlock\b/);
    expect(indexSource).not.toMatch(/<Content\s*\/>/);
    expect(indexSource).not.toMatch(/class=["'][^"']*page-content[^"']*["']/);

    // 2. Mascot is the ABSOLUTE LAST section inside main
    const mainMatch = homeHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    expect(mainMatch).toBeDefined();
    if (mainMatch) {
      const mainContent = mainMatch[1].trim();
      expect(mainContent).toMatch(/<section\b[^>]*class=["'][^"']*mascot-close[^"']*["'][\s\S]*?<\/section>\s*$/i);
    }

    // 3. FAQ is present BEFORE mascot and styled
    const faqPos = homeHtml.indexOf('class="home-faq');
    const mascotPos = homeHtml.indexOf('class="mascot-close');
    expect(faqPos).toBeGreaterThan(0);
    expect(mascotPos).toBeGreaterThan(0);
    expect(faqPos).toBeLessThan(mascotPos);

    // 4. FAQPage schema emitted in head
    expect(homeHtml).toMatch(/"@type"\s*:\s*"FAQPage"/);
  });

  it('SPEC-P5-V3-HF-02: Home Contact & Address Canonical Invariants (AC-HF-06)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // Phone / WhatsApp
    expect(homeHtml).toMatch(/99\s*920\s*1024|999201024/);

    // Canonical address
    expect(homeHtml).toContain('Av. República N35-231 y Francisco Hernández');
    expect(homeHtml).toContain('frente a Plaza de las Américas');

    // Ecuador-specific climbing terms
    expect(homeHtml).toContain('autoaseguro');
    expect(homeHtml).toContain('boulder');
    expect(homeHtml).toContain('cuerda');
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
    for (const { distFile } of routes) {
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

  it('SPEC-P5-V3-10: Comprehensive Banned Vocabulary & Dialect Purge (AC-HF-04, A3, OD-06, OD-07, AC-02, AC-10)', () => {
    const fullBannedList = [
      'somos la bomba',
      'parchar',
      'parche',
      'finde',
      'brutal',
      'mega bonus',
      '/pax',
      'cero riesgos',
      'completamente seguro',
      '100% seguro',
      'garantizad',
      'riesgo cero',
      '100% confianza',
      'tu tranquilidad está garantizada',
      'premio sorpresa',
      'parrillada los lunes',
      'magnesia',
      'soga',
      'rocódromo',
      'líder indiscutible',
      'estándar mundial de oro',
      'premium',
      'experiencia única',
      'inolvidable',
      'soluciones',
      'de primer nivel',
      'tenés',
      'querés',
      'podés',
      'sumate',
      'anotate',
      'reservá',
      'escalá',
      'vení',
      'venite',
      'mirá',
      'probá',
      'laburo',
      'laburar',
      'copado',
      'buena onda',
      'buenísimo onda',
      'bárbaro',
      'chabón',
      'pibe',
      'piba',
      'boludo',
      'quilombo',
      'al toque',
      'bondi',
    ];

    const forbiddenEcom = ['carrito', 'checkout', 'comprar ahora', 'añadir al carrito', 'add to cart', 'tienda online'];
    const forbiddenPhones = ['98 319 4361', '98 471 9495', '983194361', '984719495'];

    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8').toLowerCase();

      for (const term of fullBannedList) {
        expect(html, `File ${distFile} contains banned term "${term}"`).not.toContain(term.toLowerCase());
      }
      for (const term of forbiddenEcom) {
        expect(html, `File ${distFile} contains ecom term "${term}"`).not.toContain(term.toLowerCase());
      }
      for (const phone of forbiddenPhones) {
        expect(html, `File ${distFile} contains legacy phone "${phone}"`).not.toContain(phone);
      }

      // Standalone regexes
      expect(html).not.toMatch(/\bpax\b/i);
      expect(html).not.toMatch(/\bche\b/i);
      expect(html).not.toMatch(/\bvos\b/i);
      expect(html).not.toMatch(/\bsos\b/i);
      expect(html).not.toMatch(/\bposta\b/i);
      expect(html).not.toMatch(/\bpiola\b/i);
      expect(html).not.toMatch(/\bbondi\b/i);
      expect(html).not.toMatch(/\bmina\b/i);
      expect(html).not.toMatch(/\bpibe\b/i);
      expect(html).not.toMatch(/\bpiba\b/i);
      expect(html).not.toMatch(/\bre\s+buen[oa]\b/i);
    }
  });
});
