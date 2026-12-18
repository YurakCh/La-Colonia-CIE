import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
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

describe('Sprint v3 Wave 2.7: Staging No-Index & Zero-Cache Governance Suite', () => {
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
  // WAVE 2: DUAL-HIERARCHY HERO, VISUAL SOUL & INTERIOR HARMONIZATION
  // =========================================================================

  it('SPEC-P5-V3-01: Dual-Hierarchy Home Hero H1, Subtitle, CTA & Media (AC-W2-01, AC-VR-01)', () => {
    const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');

    // 1. Single <h1> encapsulates BOTH descriptor tag AND vibrant brand headline (AC-W2-01, P1-DUAL-HERO)
    const h1Matches = [...homeHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    expect(h1Matches).toHaveLength(1);
    const h1Content = h1Matches[0][1];

    // Eyebrow tag inside <h1>
    expect(h1Content).toMatch(/<span\b[^>]*class=["'][^"']*hero-descriptor[^"']*["'][^>]*>\s*Escalada en Quito\s*·\s*Frente a Plaza de las Américas\s*<\/span>/i);

    // Headline inside <h1>: "Escala,<br>juega,<br>conecta." ("juega" restored per IPC 088 Dual-Hierarchy Mandate)
    expect(h1Content).toMatch(/<span\b[^>]*class=["'][^"']*hero-headline[^"']*["'][^>]*>[\s\S]*?Escala[\s\S]*?juega[\s\S]*?conecta[\s\S]*?<\/span>/i);

    // Verify .hero-descriptor renders BEFORE .hero-headline inside <h1>
    const descriptorPos = h1Content.indexOf('hero-descriptor');
    const headlinePos = h1Content.indexOf('hero-headline');
    expect(descriptorPos).toBeGreaterThan(-1);
    expect(headlinePos).toBeGreaterThan(-1);
    expect(descriptorPos).toBeLessThan(headlinePos);

    // 2. Subtitle carries exact canonical text verbatim (AC-W2-01, SDD §2.1 R-VR-01)
    const heroMatch = homeHtml.match(/<section\b[^>]*class=["'][^"']*hero[^"']*["'][\s\S]*?<\/section>/i);
    expect(heroMatch).toBeDefined();
    const heroHtml = heroMatch ? heroMatch[0] : '';

    const subtitleMatch = heroHtml.match(/<p\b[^>]*class=["'][^"']*hero-subtitle[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
    expect(subtitleMatch).toBeDefined();
    if (subtitleMatch) {
      const subtitleText = subtitleMatch[1].replace(/\s+/g, ' ').trim();
      expect(subtitleText).toBe('Gimnasio de escalada con muro de cuerda de 18 m, autoaseguro y boulder para todos los niveles.');
    }

    // 3. Hero purge verification: zero "más vibra", zero "Centro Integral de Escalada en Quito"
    expect(heroHtml).not.toContain('más vibra');
    expect(heroHtml).not.toContain('Centro Integral de Escalada en Quito');

    // 4. Hero.astro source contract: exactly ONE literal <h1 in source (landmine prevention)
    const heroSource = readFileSync(resolve(siteRoot, 'src/components/Hero.astro'), 'utf-8');
    const h1SourceCount = (heroSource.match(/<h1\b/g) || []).length;
    expect(h1SourceCount).toBe(1);

    // 5. Two action buttons (preserved from Wave 1)
    expect(heroHtml).toMatch(/<a\b[^>]*href=["']\/planes["'][^>]*>[\s\S]*?Ver Promos[\s\S]*?<\/a>/i);
    expect(heroHtml).toMatch(/<a\b[^>]*href=["']\/cursos["'][^>]*>[\s\S]*?Empieza a Escalar[\s\S]*?<\/a>/i);

    // 6. Rock-shape photo container holding eager climber image
    expect(heroHtml).toMatch(/class=["'][^"']*rock-shape[^"']*hero-media[^"']*["']|class=["'][^"']*hero-media[^"']*rock-shape[^"']*["']/);
    expect(heroHtml).toMatch(/<img\b[^>]*climber\.[^"']+\.webp/i);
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
        html.includes('bg-white') ||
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

  it('SPEC-P5-V3-11: Canonical Index Content Frontmatter Integrity (AC-W12-05)', () => {
    const indexPath = resolve(siteRoot, 'src/content/pages/index.md');
    expect(existsSync(indexPath)).toBe(true);
    const content = readFileSync(indexPath, 'utf-8');

    // Parse frontmatter
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n([\s\S]*))?$/);
    expect(fmMatch).toBeDefined();
    if (!fmMatch) return;

    const fmLines = fmMatch[1].split(/\r?\n/);
    const fm: Record<string, string> = {};
    for (const line of fmLines) {
      const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (kv) {
        let val = kv[2].trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        fm[kv[1]] = val;
      }
    }

    // 1. Frontmatter h1 strictly equals canonical plain string (AC-W12-05)
    expect(fm.h1).toBe('Escalada en Quito, frente a Plaza de las Américas');

    // 2. Frontmatter description length 120-160 chars, proper accents, required keywords (AC-W12-05)
    expect(fm.description).toBeDefined();
    const desc = fm.description || '';
    expect(desc.length).toBeGreaterThanOrEqual(120);
    expect(desc.length).toBeLessThanOrEqual(160);
    expect(desc).toContain('escalada');
    expect(desc).toContain('Quito');
    expect(desc).toContain('Plaza de las Américas');

    // 3. Body byte-identical to baseline checkpoint (AC-W12-05)
    let baselineBody = '';
    try {
      const baselineRaw = execSync('git show v3-wave1.2-checkpoint:site/src/content/pages/index.md', {
        cwd: siteRoot,
        encoding: 'utf-8',
      });
      const baselineFmMatch = baselineRaw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n([\s\S]*))?$/);
      if (baselineFmMatch && baselineFmMatch[2]) {
        baselineBody = baselineFmMatch[2].replace(/\r\n/g, '\n').trim();
      }
    } catch {
      // Fallback if git binary unavailable
    }

    const currentBody = (fmMatch[2] || '').replace(/\r\n/g, '\n').trim();
    if (baselineBody) {
      expect(currentBody).toBe(baselineBody);
    }
    expect(currentBody).toContain('## Espacio de escalada para toda la comunidad');
    expect(currentBody).toContain('## Comunidad activa y preparacion integral en Quito');

    // Invariant baseline fields
    expect(fm.route).toBe('/');
    expect(fm.title).toBe('Escalada en Quito | La Colonia Gimnasio de Escalada');
    expect(fm.ogImage).toBe('/og/index.jpg');
    expect(fm.factBlock).toContain('La Colonia Centro Integral de Escalada');
  });

  it('SPEC-P5-V3-12: CSS Deduplication: Shared Interior Layout Classes in global.css (AC-W2-03, R-TD-03)', () => {
    const globalCssPath = resolve(siteRoot, 'src/styles/global.css');
    expect(existsSync(globalCssPath)).toBe(true);
    const globalCss = readFileSync(globalCssPath, 'utf-8');

    const requiredSharedClasses = [
      '.page-content',
      '.section-container',
      '.cards-grid',
      '.photo-slot-hero',
      '.photo-placeholder',
      '.internal-links',
      '.internal-links-list',
    ];
    for (const cls of requiredSharedClasses) {
      expect(globalCss, `global.css must define shared layout class ${cls}`).toContain(cls);
    }
  });

  it('SPEC-P5-V3-13: Interior Pages Harmonization & Visual Contrast (AC-W2-04)', () => {
    const primaryInteriorRoutes = [
      { route: '/cursos', file: 'cursos/index.html' },
      { route: '/planes', file: 'planes/index.html' },
      { route: '/espacios', file: 'espacios/index.html' },
      { route: '/tienda-escalada-quito', file: 'tienda-escalada-quito/index.html' },
    ];

    for (const { route, file } of primaryInteriorRoutes) {
      const html = readFileSync(resolve(distDir, file), 'utf-8');

      // 1. Both .bg-yellow and .bg-dark present for wireframe visual rhythm
      expect(html, `Route ${route} must have at least one .bg-yellow element`).toMatch(/\bbg-yellow\b/);
      expect(html, `Route ${route} must have at least one .bg-dark element`).toMatch(/\bbg-dark\b/);

      // 2. Rock-shape photo slot
      expect(html, `Route ${route} must have a rock-shape container`).toMatch(/\brock-shape\b/);

      // 3. Breadcrumb navigation
      expect(html, `Route ${route} must have breadcrumb navigation`).toMatch(/<nav\b[^>]*aria-label=["']Migas de pan["']/i);

      // 4. FAQ accordion
      expect(html, `Route ${route} must have FAQ section`).toMatch(/class=["'][^"']*faq[^"']*["']/i);
    }
  });

  it('SPEC-P5-V3-14: Petzl Qualification on Interior Pages & Pricing Discipline (AC-W2-05)', () => {
    // 1. Petzl on /cursos must be strictly qualified to courses
    const cursosHtml = readFileSync(resolve(distDir, 'cursos/index.html'), 'utf-8');
    expect(cursosHtml).toMatch(/equipo Petzl certificado en cursos/i);
    expect(cursosHtml).not.toMatch(/equipo Petzl incluido(?!.*en cursos)/i);

    // 2. Zero unconfirmed hardcoded prices in HTML markup across all 8 routes
    const forbiddenHardcodedPrices = ['$7.50', '$5.00', '$8.00'];
    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');
      for (const price of forbiddenHardcodedPrices) {
        expect(html, `Route ${distFile} contains unconfirmed hardcoded price ${price}`).not.toContain(price);
      }
    }

    // Zero hardcoded estimated price text on /cursos
    expect(cursosHtml).not.toMatch(/tarifas vigentes se estiman en \$90/i);
    expect(cursosHtml).not.toMatch(/\$110 mensuales/i);

    // 3. Zero banned words across all 8 routes (re-verify core banned terms)
    const coreBannedWords = ['somos la bomba', 'parchar', 'comunidad brutal', 'finde', '/pax'];
    for (const { distFile } of routes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8').toLowerCase();
      for (const word of coreBannedWords) {
        expect(html, `Route ${distFile} contains banned word "${word}"`).not.toContain(word);
      }
    }
  });

  it('SPEC-P5-V3-15: FAQ Orange "+"/"−" Badge Component Specification (DIR-W2.5-01, AC-W25-01)', () => {
    const faqPath = resolve(siteRoot, 'src/components/Faq.astro');
    expect(existsSync(faqPath)).toBe(true);
    const faqContent = readFileSync(faqPath, 'utf-8');

    // 1. Native marker removal & list-style: none
    expect(faqContent).toMatch(/\.faq-question\b[\s\S]*?list-style:\s*none/i);
    expect(faqContent).toMatch(/::-webkit-details-marker\s*\{\s*display:\s*none\s*;?\s*\}/i);

    // 2. Closed state (+) badge with orange background, charcoal border, bold font
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?content:\s*["']\+["']/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?display:\s*inline-flex/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?width:\s*2rem/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?height:\s*2rem/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?background-color:\s*var\(--color-orange\)/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?color:\s*var\(--color-charcoal\)/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?border:\s*2px\s+solid\s+var\(--color-charcoal\)/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?border-radius:\s*var\(--border-radius-sm\)/i);
    expect(faqContent).toMatch(/\.faq-question::after\s*\{[\s\S]*?font-family:\s*var\(--font-heading\)/i);

    // 3. Open state (details[open]): question yellow bg, 3px solid charcoal border-bottom, minus badge
    expect(faqContent).toMatch(/\.faq-item\[open\]\s*(?:>\s*)?\.faq-question\s*\{[\s\S]*?background-color:\s*var\(--color-yellow\)/i);
    expect(faqContent).toMatch(/\.faq-item\[open\]\s*(?:>\s*)?\.faq-question\s*\{[\s\S]*?border-bottom:\s*3px\s+solid\s+var\(--color-charcoal\)/i);
    expect(faqContent).toMatch(/\.faq-item\[open\]\s*(?:>\s*)?\.faq-question::after\s*\{[\s\S]*?content:\s*["']\\2212["']/i);

    // 4. Focus & hover interaction states
    expect(faqContent).toMatch(/\.faq-question:focus-visible\s*\{[\s\S]*?outline:\s*3px\s+solid\s+var\(--color-orange\)/i);
    expect(faqContent).toMatch(/\.faq-item:hover\s*\{[\s\S]*?box-shadow:\s*var\(--shadow-hover\)/i);
  });

  it('SPEC-P5-V3-16: Pure White Canvas & Eradication of Gray Cement Slabs (DIR-W2.5-02, AC-W25-02..04)', () => {
    // 1. Home FAQ has bg-white, zero bg-alt
    const homeIndexPath = resolve(pagesDir, 'index.astro');
    const homeDistPath = resolve(distDir, 'index.html');
    const homeSrc = readFileSync(homeIndexPath, 'utf-8');
    const homeDist = readFileSync(homeDistPath, 'utf-8');

    expect(homeSrc).toMatch(/class=["'][^"']*home-faq\s+bg-white[^"']*["']/);
    expect(homeSrc).not.toMatch(/class=["'][^"']*home-faq[^"']*bg-alt/);
    expect(homeDist).toMatch(/class=["'][^"']*home-faq\s+bg-white[^"']*["']/);
    expect(homeDist).not.toMatch(/class=["'][^"']*home-faq[^"']*bg-alt/);

    // 2. Global CSS defines .bg-white and .bg-alt as white, and internal-links-list li uses white
    const globalCssPath = resolve(siteRoot, 'src/styles/global.css');
    const globalCss = readFileSync(globalCssPath, 'utf-8');
    expect(globalCss).toMatch(/\.bg-white/);
    expect(globalCss).toMatch(/\.bg-alt/);
    expect(globalCss).toMatch(/\.bg-white[^{]*\{[^}]*background-color:\s*var\(--color-white\)/i);
    expect(globalCss).toMatch(/\.internal-links-list\s+li\s*\{[^}]*background-color:\s*var\(--color-white\)/i);

    // 3. FactBlock component uses white background
    const factBlockPath = resolve(siteRoot, 'src/components/FactBlock.astro');
    const factBlockSrc = readFileSync(factBlockPath, 'utf-8');
    expect(factBlockSrc).toMatch(/background-color:\s*var\(--color-white\)/i);
    expect(factBlockSrc).not.toMatch(/background-color:\s*var\(--color-lilac\)/i);

    // 4. Absolute zero background: var(--color-lilac) in src/
    const srcDirs = [
      resolve(siteRoot, 'src/styles'),
      resolve(siteRoot, 'src/components'),
      resolve(siteRoot, 'src/pages'),
    ];

    for (const dir of srcDirs) {
      const files = readdirSync(dir, { recursive: true });
      for (const file of files) {
        if (typeof file !== 'string') continue;
        if (!file.endsWith('.astro') && !file.endsWith('.css')) continue;
        const filePath = resolve(dir, file);
        const content = readFileSync(filePath, 'utf-8');
        expect(
          content,
          `File ${file} in ${dir} must NOT use --color-lilac as background`
        ).not.toMatch(/background(?:-color)?:\s*var\(--color-lilac\)/i);
      }
    }

    // 5. Interior pages local CSS deduplication: no redeclarations of .photo-slot-hero or .internal-links-list
    const interiorPageFiles = [
      'cursos.astro',
      'planes.astro',
      'espacios.astro',
      'tienda-escalada-quito.astro',
      'danza-aerea.astro',
      'muro-movil.astro',
      'contacto.astro',
    ];

    for (const pageFile of interiorPageFiles) {
      const pageSrc = readFileSync(resolve(pagesDir, pageFile), 'utf-8');
      const styleMatch = pageSrc.match(/<style>([\s\S]*?)<\/style>/i);
      if (styleMatch) {
        const localStyle = styleMatch[1];
        expect(localStyle, `Page ${pageFile} local <style> should not redeclare .photo-slot-hero`).not.toContain('.photo-slot-hero');
        expect(localStyle, `Page ${pageFile} local <style> should not redeclare .internal-links-list`).not.toContain('.internal-links-list');
      }
    }
  });

  it('SPEC-P5-V3-17: Brand Assets, Favicons & Interior Visual Imagery Resolution (DIR-W2.6-04-A, AC-W26-01..03)', () => {
    // 1. Brand Assets and Favicons on Disk in public/
    const publicBrandDir = resolve(siteRoot, 'public/assets/brand');
    const requiredAssets = [
      resolve(publicBrandDir, 'mascota.svg'),
      resolve(publicBrandDir, 'isotipo-line-light.svg'),
      resolve(publicBrandDir, 'isotipo-color.svg'),
      resolve(siteRoot, 'public/favicon.svg'),
      resolve(siteRoot, 'public/favicon.ico'),
      resolve(siteRoot, 'public/og/tienda-escalada-quito.jpg'),
    ];

    for (const filePath of requiredAssets) {
      expect(existsSync(filePath), `Required asset on disk must exist: ${filePath}`).toBe(true);
      expect(statSync(filePath).size, `Asset must have non-zero size: ${filePath}`).toBeGreaterThan(0);
    }

    // 2. Favicons in HTML Head Across All 8 Routes
    for (const { distFile, route } of routes) {
      const htmlPath = resolve(distDir, distFile);
      expect(existsSync(htmlPath), `Dist file for route ${route} must exist`).toBe(true);
      const html = readFileSync(htmlPath, 'utf-8');
      const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
      expect(headMatch, `Route ${route} must contain a <head> element`).toBeTruthy();
      const headContent = headMatch ? headMatch[1] : '';

      // Check SVG favicon: <link rel="icon" type="image/svg+xml" href="/favicon.svg">
      const hasSvgFavicon =
        /<link\b[^>]*?\brel=["']icon["'][^>]*?\bhref=["']\/favicon\.svg["'][^>]*?>/i.test(headContent) ||
        /<link\b[^>]*?\bhref=["']\/favicon\.svg["'][^>]*?\brel=["']icon["'][^>]*?>/i.test(headContent);
      expect(hasSvgFavicon, `Route ${route} must include <link rel="icon" ... href="/favicon.svg"> in <head>`).toBe(true);

      // Check ICO favicon fallback: <link rel="icon" href="/favicon.ico">
      const hasIcoFavicon =
        /<link\b[^>]*?\brel=["']icon["'][^>]*?\bhref=["']\/favicon\.ico["'][^>]*?>/i.test(headContent) ||
        /<link\b[^>]*?\bhref=["']\/favicon\.ico["'][^>]*?\brel=["']icon["'][^>]*?>/i.test(headContent);
      expect(hasIcoFavicon, `Route ${route} must include <link rel="icon" ... href="/favicon.ico"> in <head>`).toBe(true);
    }

    // 3. Interior Visual Imagery: real <img> tags and ZERO <p class="photo-placeholder">
    const interiorRoutes = routes.filter((r) => r.route !== '/');
    for (const { distFile, route } of interiorRoutes) {
      const html = readFileSync(resolve(distDir, distFile), 'utf-8');

      // Zero photo placeholders
      expect(
        html,
        `Route ${route} must have ZERO <p class="photo-placeholder"> elements`
      ).not.toContain('class="photo-placeholder"');

      // Must render real <img> elements inside photo containers (.photo-slot-hero, .photo-slot-item, .product-stage-slot)
      const containerRegex = /<(?:div|figure|aside)\b[^>]*?class=["'][^"']*(?:photo-slot-hero|photo-slot-item|product-stage-slot)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|figure|aside)>/gi;
      const containers = [...html.matchAll(containerRegex)];
      expect(
        containers.length,
        `Route ${route} must contain at least one photo container (.photo-slot-hero, .photo-slot-item, or .product-stage-slot)`
      ).toBeGreaterThan(0);

      for (const containerMatch of containers) {
        const containerHtml = containerMatch[0];
        const imgMatch = containerHtml.match(/<img\b[^>]*?>/i);
        expect(
          imgMatch,
          `Photo container in route ${route} must render a real <img> element:\n${containerHtml}`
        ).toBeTruthy();

        if (imgMatch) {
          const imgTag = imgMatch[0];
          const altMatch = imgTag.match(/\balt=["']([^"']*)["']/i);
          expect(
            altMatch && altMatch[1].trim().length > 0,
            `<img> element in route ${route} photo container must have non-empty alt attribute:\n${imgTag}`
          ).toBe(true);
        }
      }
    }
  });

  it('SPEC-P5-V3-18: Exhaustive <img src>, og:image, and <a href> Integrity Across All 8 Built Routes (DIR-W2.6-04-B, AC-W26-04)', () => {
    const validRoutes = new Set([
      '/',
      '/cursos',
      '/planes',
      '/espacios',
      '/tienda-escalada-quito',
      '/danza-aerea',
      '/muro-movil',
      '/contacto',
    ]);

    let totalImagesChecked = 0;
    let totalOgImagesChecked = 0;
    let totalLinksChecked = 0;

    for (const { distFile, route } of routes) {
      const htmlPath = resolve(distDir, distFile);
      expect(existsSync(htmlPath), `Dist file for route ${route} must exist`).toBe(true);
      const html = readFileSync(htmlPath, 'utf-8');

      // 1. Exhaustive Image Resolution (0 Broken Images)
      const imgMatches = [...html.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)];
      expect(imgMatches.length, `Route ${route} must render at least one <img>`).toBeGreaterThan(0);

      for (const imgMatch of imgMatches) {
        const src = imgMatch[1];
        totalImagesChecked++;

        // Only validate local assets; external image CDNs if any would be checked differently
        if (!src.startsWith('http://') && !src.startsWith('https://') && !src.startsWith('data:')) {
          const localPath = resolve(distDir, src.replace(/^\//, ''));
          expect(
            existsSync(localPath),
            `Local image src="${src}" in route ${route} must resolve to an existing file in dist`
          ).toBe(true);
          expect(
            statSync(localPath).size,
            `Local image src="${src}" in route ${route} must have non-zero size`
          ).toBeGreaterThan(0);
        }
      }

      // 2. Exhaustive OG Image Resolution (0 Broken og:image)
      const ogMatch =
        html.match(/<meta\b[^>]*?property=["']og:image["'][^>]*?content=["']([^"']+)["']/i) ||
        html.match(/<meta\b[^>]*?content=["']([^"']+)["'][^>]*?property=["']og:image["']/i);
      expect(ogMatch, `Route ${route} must have an og:image meta tag`).toBeTruthy();

      if (ogMatch) {
        const ogUrl = ogMatch[1];
        totalOgImagesChecked++;
        // Extract pathname from full canonical URL or relative path
        const pathname = ogUrl.replace(/^https?:\/\/[^\/]+/, '');
        const ogLocalPath = resolve(distDir, pathname.replace(/^\//, ''));
        expect(
          existsSync(ogLocalPath),
          `OG image "${ogUrl}" in route ${route} must resolve to an existing file in dist (${ogLocalPath})`
        ).toBe(true);
        expect(
          statSync(ogLocalPath).size,
          `OG image "${ogUrl}" in route ${route} must have non-zero size`
        ).toBeGreaterThan(0);
      }

      // 3. Exhaustive Link Integrity (0 Broken Links)
      const linkMatches = [...html.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)];
      expect(linkMatches.length, `Route ${route} must contain navigation links`).toBeGreaterThan(0);

      for (const linkMatch of linkMatches) {
        const href = linkMatch[1];
        totalLinksChecked++;

        // Banned link formats per DIR-W2.6-04-B
        expect(href, `Route ${route} contains empty href`).not.toBe('');
        expect(href, `Route ${route} contains empty anchor href="#"`).not.toBe('#');
        expect(href, `Route ${route} contains javascript: href`).not.toMatch(/^javascript:/i);
        expect(href, `Route ${route} contains obsolete /outdoor-store href`).not.toContain('/outdoor-store');

        // Valid link classification
        let isValid = false;

        // (a) Canonical route
        if (validRoutes.has(href)) {
          isValid = true;
        }
        // (b) In-page anchor: #id exists in this file
        else if (href.startsWith('#')) {
          const targetId = href.slice(1);
          const hasId =
            html.includes(`id="${targetId}"`) ||
            html.includes(`id='${targetId}'`) ||
            html.includes(`id=${targetId}`);
          expect(
            hasId,
            `In-page anchor href="${href}" in route ${route} must reference an existing element id`
          ).toBe(true);
          isValid = true;
        }
        // (c) Approved external protocol / domain
        else if (
          href.startsWith('https://wa.me/593999201024') ||
          href.startsWith('https://www.instagram.com/') ||
          href.startsWith('https://instagram.com/') ||
          href.startsWith('https://yurakchalen.com') ||
          href.startsWith('tel:+593999201024') ||
          href.startsWith('https://maps.google.com/') ||
          href.startsWith('https://www.google.com/maps/') ||
          href.startsWith('https://goo.gl/maps')
        ) {
          isValid = true;
        }

        expect(
          isValid,
          `Route ${route} contains unauthorized or unresolvable href: "${href}"`
        ).toBe(true);
      }
    }

    expect(totalImagesChecked).toBeGreaterThan(0);
    expect(totalOgImagesChecked).toBe(8);
    expect(totalLinksChecked).toBeGreaterThan(0);
  });

  it('SPEC-P5-V3-19: Staging Server No-Index & Disallow Robots Governance (DIR-STG-01, AC-STG-01)', async () => {
    // 1. Script existence on disk
    const stagingServerPath = resolve(siteRoot, 'scripts/staging-server.mjs');
    expect(existsSync(stagingServerPath), 'site/scripts/staging-server.mjs must exist on disk').toBe(true);

    // 2. package.json preview:staging wiring
    const pkgJsonPath = resolve(siteRoot, 'package.json');
    const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
    expect(pkgJson.scripts?.['preview:staging'], 'package.json must contain preview:staging script').toBe(
      'node scripts/staging-server.mjs'
    );

    // 3. Dynamic import of createStagingServer
    const { createStagingServer } = await import(pathToFileURL(stagingServerPath).href);
    expect(typeof createStagingServer, 'createStagingServer must be exported as a function').toBe('function');

    // 4. Spin up server on ephemeral port (0)
    const server = createStagingServer(distDir);
    await new Promise<void>((res) => server.listen(0, res));

    try {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      expect(port).toBeGreaterThan(0);
      const baseUrl = `http://127.0.0.1:${port}`;

      const endpoints = ['/', '/cursos', '/assets/brand/mascota.svg', '/robots.txt'];

      for (const endpoint of endpoints) {
        const response = await fetch(`${baseUrl}${endpoint}`);

        // 6. Assert x-robots-tag header
        expect(
          response.headers.get('x-robots-tag'),
          `Response for ${endpoint} must have strict x-robots-tag`
        ).toBe('noindex, nofollow, noarchive, nosnippet');

        if (endpoint === '/') {
          // 7. Assert HTML contains injected robots meta tag
          const html = await response.text();
          expect(html).toMatch(/<meta\b[^>]*?\bname=["']robots["'][^>]*?\bcontent=["']noindex,\s*nofollow,\s*noarchive,\s*nosnippet["']/i);
        } else if (endpoint === '/robots.txt') {
          // 8. Assert robots.txt contains Disallow: / and NOT Allow: /
          const robotsTxt = await response.text();
          expect(robotsTxt).toContain('Disallow: /');
          expect(robotsTxt).not.toContain('Allow: /');
        }
      }
    } finally {
      // 9. Cleanly close server
      await new Promise<void>((res) => server.close(() => res()));
    }
  });

  it('SPEC-P5-V3-20: Staging Zero-Cache Headers & Production SEO Preservation (DIR-STG-02, AC-STG-02, AC-STG-03)', async () => {
    // 1. Script existence & dynamic import
    const stagingServerPath = resolve(siteRoot, 'scripts/staging-server.mjs');
    expect(existsSync(stagingServerPath), 'site/scripts/staging-server.mjs must exist on disk').toBe(true);

    const { createStagingServer } = await import(pathToFileURL(stagingServerPath).href);
    const server = createStagingServer(distDir);
    await new Promise<void>((res) => server.listen(0, res));

    try {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      expect(port).toBeGreaterThan(0);
      const baseUrl = `http://127.0.0.1:${port}`;

      // 2. Anti-cache headers on HTML, static asset, and redirect
      const checkEndpoints = [
        { url: '/', expectStatus: 200 },
        { url: '/assets/brand/isotipo-line-light.svg', expectStatus: 200 },
        { url: '/outdoor-store', expectStatus: 301 },
      ];

      for (const { url, expectStatus } of checkEndpoints) {
        const res = await fetch(`${baseUrl}${url}`, { redirect: 'manual' });
        expect(res.status, `Status for ${url} should match`).toBe(expectStatus);

        // 3. Strict zero-cache headers
        expect(
          res.headers.get('cache-control'),
          `cache-control on ${url} must forbid caching`
        ).toBe('no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');

        expect(res.headers.get('pragma'), `pragma on ${url} must be no-cache`).toBe('no-cache');
        expect(res.headers.get('expires'), `expires on ${url} must be 0`).toBe('0');
        expect(res.headers.get('cdn-cache-control'), `cdn-cache-control on ${url} must be no-store`).toBe('no-store');
        expect(
          res.headers.get('cloudflare-cdn-cache-control'),
          `cloudflare-cdn-cache-control on ${url} must be no-store`
        ).toBe('no-store');

        // 4. Assert 301 redirect destination
        if (url === '/outdoor-store') {
          const location = res.headers.get('location');
          expect(location, 'Redirect location for /outdoor-store must point to /tienda-escalada-quito').toMatch(
            /\/tienda-escalada-quito\/?$/
          );
        }
      }
    } finally {
      // 5. Cleanly close server
      await new Promise<void>((res) => server.close(() => res()));
    }

    // 6. Validate Production Static Artifacts on disk
    const distIndexPath = resolve(distDir, 'index.html');
    const distIndexHtml = readFileSync(distIndexPath, 'utf-8');
    expect(
      distIndexHtml,
      'Production site/dist/index.html on disk must NOT contain noindex meta tag'
    ).not.toContain('<meta name="robots" content="noindex');

    const publicRobotsPath = resolve(siteRoot, 'public/robots.txt');
    const publicRobotsTxt = readFileSync(publicRobotsPath, 'utf-8');
    expect(publicRobotsTxt, 'Production robots.txt must contain Allow: /').toContain('Allow: /');
    expect(publicRobotsTxt, 'Production robots.txt must reference production sitemap').toContain(
      'Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml'
    );

    const publicHeadersPath = resolve(siteRoot, 'public/_headers');
    const publicHeaders = readFileSync(publicHeadersPath, 'utf-8');
    expect(
      publicHeaders,
      'Production _headers must retain immutable cache for /_astro/*'
    ).toContain('Cache-Control: public, max-age=31536000, immutable');
  });

  it('SPEC-P5-V3-21: Curated Real WebP Photography & Canonical Manifest Alt Integrity (DIR-W2.8-01, DIR-W2.8-02, AC-W28-01..03)', () => {
    interface CuratedSlotSpec {
      route: RoutePath;
      distFile: string;
      webp: string;
      alt: string;
    }

    const curatedSlots: CuratedSlotSpec[] = [
      {
        route: '/cursos',
        distFile: 'cursos/index.html',
        webp: 'la-colonia-muro-interior-ninos-clase.webp',
        alt: 'Niños escalando en muro interior de La Colonia en Quito',
      },
      {
        route: '/planes',
        distFile: 'planes/index.html',
        webp: 'la-colonia-muro-exterior-quito-2.webp',
        alt: 'Escaladores en muro exterior de La Colonia en Quito, Ecuador',
      },
      {
        route: '/espacios',
        distFile: 'espacios/index.html',
        webp: 'la-colonia-muro-interior-escalada-boulder.webp',
        alt: 'Escalada en muro interior del gimnasio La Colonia en Quito',
      },
      {
        route: '/espacios',
        distFile: 'espacios/index.html',
        webp: 'la-colonia-muro-exterior-quito.webp',
        alt: 'Escalador en muro exterior de La Colonia en Quito, Ecuador',
      },
      {
        route: '/espacios',
        distFile: 'espacios/index.html',
        webp: 'la-colonia-comunidad-grupal-escalada-quito.webp',
        alt: 'Grupo en La Colonia, Quito, con equipo de escalada en sala interior',
      },
      {
        route: '/tienda-escalada-quito',
        distFile: 'tienda-escalada-quito/index.html',
        webp: 'la-colonia-muro-interior-escalada-quetzal-2.webp',
        alt: 'Equipos de escalada en La Colonia, Quito, para entrenamiento interior',
      },
      {
        route: '/tienda-escalada-quito',
        distFile: 'tienda-escalada-quito/index.html',
        webp: 'la-colonia-muro-interior-escalada-quetzal-3.webp',
        alt: 'Equipos de escalada en La Colonia, Quito, para entrenamiento interior',
      },
      {
        route: '/danza-aerea',
        distFile: 'danza-aerea/index.html',
        webp: 'la-colonia-danza-aerea-telas-interior.webp',
        alt: 'Danza aérea en telas en La Colonia, Quito, dentro del gimnasio',
      },
      {
        route: '/muro-movil',
        distFile: 'muro-movil/index.html',
        webp: 'la-colonia-muro-movil-evento-quito.webp',
        alt: 'La Colonia en Quito con muro móvil para eventos al aire libre',
      },
      {
        route: '/contacto',
        distFile: 'contacto/index.html',
        webp: 'la-colonia-muro-exterior-quito-5.webp',
        alt: 'Muro exterior de La Colonia en Quito con escalador y equipo de mantenimiento',
      },
    ];

    // 1. Cross-Verification Against Canonical img/manifest.json (AC-W28-02)
    const manifestPath = resolve(siteRoot, '../img/manifest.json');
    expect(existsSync(manifestPath), 'Canonical manifest img/manifest.json must exist').toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as Array<{
      webp: string;
      alt: string;
    }>;
    const manifestByWebp = new Map(manifest.map((entry) => [entry.webp, entry.alt]));

    for (const slot of curatedSlots) {
      expect(
        manifestByWebp.has(slot.webp),
        `Curated image ${slot.webp} must exist in canonical img/manifest.json`
      ).toBe(true);
      expect(
        manifestByWebp.get(slot.webp),
        `Curated alt for ${slot.webp} must match img/manifest.json byte-for-byte`
      ).toBe(slot.alt);
    }

    // 2. Selective Curated WebP Assets on Disk (AC-W28-01)
    const publicImgDir = resolve(siteRoot, 'public/assets/img');
    const distImgDir = resolve(distDir, 'assets/img');
    expect(existsSync(publicImgDir), 'site/public/assets/img directory must exist').toBe(true);

    for (const { webp } of curatedSlots) {
      const publicPath = resolve(publicImgDir, webp);
      const distPath = resolve(distImgDir, webp);

      expect(existsSync(publicPath), `Curated WebP must exist in public/assets/img: ${webp}`).toBe(true);
      expect(statSync(publicPath).size, `Curated WebP in public/assets/img must have size > 0: ${webp}`).toBeGreaterThan(0);

      expect(existsSync(distPath), `Curated WebP must exist in dist/assets/img: ${webp}`).toBe(true);
      expect(statSync(distPath).size, `Curated WebP in dist/assets/img must have size > 0: ${webp}`).toBeGreaterThan(0);
    }

    // Prevent bloat: ONLY the 10 curated .webp files in site/public/assets/img/ (not all 49)
    const publicWebpFiles = readdirSync(publicImgDir).filter(
      (f) => typeof f === 'string' && f.endsWith('.webp')
    );
    expect(
      publicWebpFiles.length,
      `site/public/assets/img must contain ONLY the 10 curated .webp files (found ${publicWebpFiles.length})`
    ).toBe(10);

    // 3. Interior Route HTML, Exact SEO Alt & Zero Generic Fallbacks (AC-W28-02, AC-W28-03)
    const slotsByDistFile = new Map<string, CuratedSlotSpec[]>();
    for (const slot of curatedSlots) {
      const list = slotsByDistFile.get(slot.distFile) ?? [];
      list.push(slot);
      slotsByDistFile.set(slot.distFile, list);
    }

    const containerRegex =
      /<(?:div|figure|aside)\b[^>]*?class=["'][^"']*(?:photo-slot-hero|photo-slot-item|product-stage-slot)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|figure|aside)>/gi;

    for (const [distFile, expectedSlots] of slotsByDistFile.entries()) {
      const htmlPath = resolve(distDir, distFile);
      expect(existsSync(htmlPath), `Built HTML for ${distFile} must exist`).toBe(true);
      const html = readFileSync(htmlPath, 'utf-8');

      const containers = [...html.matchAll(containerRegex)];
      expect(
        containers.length,
        `Route ${distFile} must render ${expectedSlots.length} photo slot container(s)`
      ).toBeGreaterThanOrEqual(expectedSlots.length);

      const containerImgTags: string[] = [];
      for (const containerMatch of containers) {
        const innerImgs = [...containerMatch[0].matchAll(/<img\b[^>]*?>/gi)].map((m) => m[0]);
        expect(
          innerImgs.length,
          `Photo slot container in ${distFile} must contain an <img> element:\n${containerMatch[0]}`
        ).toBeGreaterThan(0);
        containerImgTags.push(...innerImgs);
      }

      // 4. Zero Generic Placeholder Fallbacks inside interior photo slot containers (AC-W28-03)
      for (const imgTag of containerImgTags) {
        const srcMatch = imgTag.match(/\bsrc=["']([^"']+)["']/i);
        const src = srcMatch ? srcMatch[1] : '';
        expect(src, `Photo slot <img> in ${distFile} must NOT reference climber.jpg`).not.toContain('climber.jpg');
        expect(src, `Photo slot <img> in ${distFile} must NOT reference muro-externo.png`).not.toContain('muro-externo.png');
        expect(src, `Photo slot <img> in ${distFile} must NOT fall back to /og/*.jpg`).not.toMatch(/\/og\/[^"']+\.jpg/i);
      }

      // Assert every assigned curated (src, alt) is rendered with required performance attributes
      for (const slot of expectedSlots) {
        const expectedSrc = `/assets/img/${slot.webp}`;
        const matchingImg = containerImgTags.find((tag) => {
          const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
          return srcMatch !== null && srcMatch[1] === expectedSrc;
        });

        expect(
          matchingImg,
          `Route ${slot.route} (${distFile}) must render curated <img src="${expectedSrc}"> inside a photo slot container`
        ).toBeTruthy();

        if (matchingImg) {
          const altMatch = matchingImg.match(/\balt=["']([^"']*)["']/i);
          expect(
            altMatch ? altMatch[1] : null,
            `Route ${slot.route} image ${slot.webp} must have exact canonical SEO alt from img/manifest.json`
          ).toBe(slot.alt);

          expect(
            matchingImg,
            `Route ${slot.route} image ${slot.webp} must include loading="lazy"`
          ).toMatch(/\bloading=["']lazy["']/i);

          expect(
            matchingImg,
            `Route ${slot.route} image ${slot.webp} must include decoding="async"`
          ).toMatch(/\bdecoding=["']async["']/i);

          expect(
            matchingImg,
            `Route ${slot.route} image ${slot.webp} must include explicit numeric width attribute`
          ).toMatch(/\bwidth=["']\d+["']/i);

          expect(
            matchingImg,
            `Route ${slot.route} image ${slot.webp} must include explicit numeric height attribute`
          ).toMatch(/\bheight=["']\d+["']/i);
        }
      }
    }
  });
});
