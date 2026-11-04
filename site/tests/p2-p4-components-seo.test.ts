import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { business } from '../src/data/business';
import type { Business } from '../src/data/types';
import {
  resolveFaq,
  localBusinessSchema,
  websiteSchema,
  faqSchema,
  breadcrumbSchema,
  courseSchemas,
  offerCatalogSchema,
  serviceSchema,
  storeSchema,
  type JsonLd,
  type FaqItem,
  type PageMeta,
} from '../src/lib/seo';
import * as seo from '../src/lib/seo';
import { INTERNAL_LINKS, type RoutePath, type InternalLink } from '../src/data/links';
import { buildLlmsTxt, GET as getLlmsTxt } from '../src/pages/llms.txt';

const siteRoot = resolve(import.meta.dirname, '..');
const siteUrl = 'https://lacolonia.yurakchalen.com';

describe('SPEC-W3A-01: FAQ Dependency Resolver (resolveFaq - R-D6)', () => {
  it('retains FAQ items without requires or with empty requires array', () => {
    const items: FaqItem[] = [
      {
        id: 'faq-intro',
        q: '¿Qué es La Colonia Centro Integral de Escalada?',
        a: 'Somos un centro integral de escalada deportiva en Quito con muro de cuerda, boulder y autoaseguros.',
      },
      {
        id: 'faq-parking',
        q: '¿Cuentan con parqueadero para clientes?',
        a: 'Sí, disponemos de espacios de parqueo para visitantes frente a Plaza de las Américas.',
        requires: [],
      },
    ];

    const resolved = resolveFaq(items, business);
    expect(resolved).toHaveLength(2);
    expect(resolved[0].id).toBe('faq-intro');
    expect(resolved[1].id).toBe('faq-parking');
  });

  it('retains FAQ items when all requires paths resolve to renderable facts (confirmed or pending)', () => {
    const items: FaqItem[] = [
      {
        id: 'faq-hours',
        q: '¿Cuáles son los horarios de atención?',
        a: 'Atendemos de lunes a jueves de 08:00 a 22:00, viernes hasta las 21:00 y fines de semana de 09:00 a 18:00.',
        requires: ['hours'],
      },
      {
        id: 'faq-contact',
        q: '¿Cómo puedo comunicarme con el gimnasio?',
        a: 'Puedes escribirnos a nuestra línea oficial de WhatsApp +593999201024.',
        requires: ['nap.phoneE164'],
      },
      {
        id: 'faq-ninos-price',
        q: '¿Cuánto cuesta el curso de niños?',
        a: 'El valor mensual es de $90 e incluye equipo Petzl certificado.',
        requires: ['courses.ninos.price'],
      },
      {
        id: 'faq-multi-renderable',
        q: '¿Dónde están ubicados y qué muros tienen?',
        a: 'Estamos en Av. República N35-231 y contamos con zona de boulder.',
        requires: ['nap.locality', 'features.boulder'],
      },
    ];

    const resolved = resolveFaq(items, business);
    expect(resolved).toHaveLength(4);
    expect(resolved.map((item: FaqItem) => item.id)).toEqual([
      'faq-hours',
      'faq-contact',
      'faq-ninos-price',
      'faq-multi-renderable',
    ]);
  });

  it('drops FAQ items when any required dotPath is unknown or non-existent', () => {
    const items: FaqItem[] = [
      {
        id: 'faq-daypass',
        q: '¿Cuál es el precio del pase diario?',
        a: 'El valor del pase diario incluye acceso ilimitado a las instalaciones.',
        requires: ['dayPass.price'],
      },
      {
        id: 'faq-gear-brands',
        q: '¿Qué marcas de seguridad utilizan?',
        a: 'Utilizamos marcas certificadas para todo el equipamiento.',
        requires: ['gear.brands'],
      },
      {
        id: 'faq-mobile-wall',
        q: '¿Cuánto cuesta contratar el muro móvil?',
        a: 'Cotizamos según la ubicación y duración del evento.',
        requires: ['mobileWall.priceFrom'],
      },
      {
        id: 'faq-wall-height',
        q: '¿Qué altura tiene el muro de cuerda?',
        a: 'El muro cuenta con diversas líneas de escalada deportiva.',
        requires: ['features.ropeWallHeightM'],
      },
      {
        id: 'faq-invalid-path',
        q: '¿Tienen servicio de cafetería?',
        a: 'Contamos con servicios complementarios en nuestras instalaciones.',
        requires: ['non.existent.path'],
      },
      {
        id: 'faq-mixed-valid-invalid',
        q: '¿Puedo ir por el día y alquilar equipo?',
        a: 'Puedes visitarnos en nuestros horarios y adquirir tu entrada en recepción.',
        requires: ['hours', 'dayPass.price'],
      },
    ];

    const resolved = resolveFaq(items, business);
    expect(resolved).toEqual([]);
  });

  it('preserves array immutability and returns empty array on empty input', () => {
    const empty: FaqItem[] = [];
    const resolvedEmpty = resolveFaq(empty, business);
    expect(resolvedEmpty).toEqual([]);

    const original: FaqItem[] = [
      { id: 'item-1', q: 'Pregunta 1', a: 'Respuesta válida y descriptiva para prueba.', requires: ['dayPass.price'] },
    ];
    const originalCopy = [...original];
    resolveFaq(original, business);
    expect(original).toEqual(originalCopy);
  });
});

describe('SPEC-W3A-02: JSON-LD Schema Builders & isSchemaEligible Gates (R-D3, R-D4, AC-05, AC-06, AC-09, AC-15)', () => {
  it('builds localBusinessSchema with confirmed NAP, amenities and strict gate exclusions', () => {
    const schema = localBusinessSchema(business, siteUrl);

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toEqual(['SportsActivityLocation', 'Organization']);
    expect(schema['@id']).toBe(`${siteUrl}/#organization`);
    expect(schema.url).toBe(`${siteUrl}/`);
    expect(schema.name).toBe('La Colonia Centro Integral de Escalada');
    expect(schema.alternateName).toBe('La Colonia CIE');
    expect(schema.telephone).toBe('+593999201024');

    const address = schema.address as Record<string, unknown>;
    expect(address['@type']).toBe('PostalAddress');
    expect(address.streetAddress).toContain('Av. República N35-231 y Francisco Hernández');
    expect(address.addressLocality).toBe('Quito');
    expect(address.addressCountry).toBe('EC');

    expect(schema.sameAs).toEqual(['https://www.instagram.com/lacolonia.cie/']);

    const amenities = schema.amenityFeature as Array<{ '@type': string; name: string; value: boolean }>;
    expect(Array.isArray(amenities)).toBe(true);
    const amenityNames = amenities.map((a) => a.name);
    expect(amenityNames).toContain('Muro de cuerda');
    expect(amenityNames).toContain('Zona de boulder');
    expect(amenityNames).toContain('Autoaseguro');
    expect(amenityNames).toContain('Zona de entrenamiento');

    expect(amenityNames).not.toContain('Slackline');
    expect(amenityNames).not.toContain('Restaurante y cafetería');
    expect(amenityNames).not.toContain('Muro al aire libre');

    // Gate checks on default business dataset
    expect(schema.openingHoursSpecification).toBeUndefined();
    expect(schema.aggregateRating).toBeUndefined();
    expect(schema.geo).toBeUndefined();
  });

  it('emits openingHoursSpecification in localBusinessSchema only when hours status is confirmed', () => {
    const cloned = structuredClone(business);
    cloned.hours.status = 'confirmed';

    const schema = localBusinessSchema(cloned, siteUrl);
    expect(schema.openingHoursSpecification).toBeDefined();

    const hoursSpecs = schema.openingHoursSpecification as Array<Record<string, unknown>>;
    expect(Array.isArray(hoursSpecs)).toBe(true);
    expect(hoursSpecs).toHaveLength(3);

    expect(hoursSpecs[0]).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '08:00',
      closes: '22:00',
    });
    expect(hoursSpecs[1]).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Friday'],
      opens: '08:00',
      closes: '21:00',
    });
    expect(hoursSpecs[2]).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday'],
      opens: '09:00',
      closes: '18:00',
    });
  });

  it('builds websiteSchema with canonical URL and es-EC language tag', () => {
    const schema = websiteSchema(business, siteUrl);

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('WebSite');
    expect(schema['@id']).toBe(`${siteUrl}/#website`);
    expect(schema.url).toBe(`${siteUrl}/`);
    expect(schema.name).toBe('La Colonia Centro Integral de Escalada');
    expect(schema.inLanguage).toBe('es-EC');
    expect(schema.publisher).toEqual({ '@id': `${siteUrl}/#organization` });
  });

  it('builds faqSchema returning null on empty array and valid FAQPage with Question/Answer entities', () => {
    expect(faqSchema([])).toBeNull();

    const items: FaqItem[] = [
      {
        id: 'faq-1',
        q: '¿Qué es el muro de cuerda?',
        a: 'Es una pared de escalada deportiva con rutas equipadas y cuerda.',
      },
      {
        id: 'faq-2',
        q: '¿Qué es el boulder?',
        a: 'Es escalada a baja altura sobre colchonetas de protección certificadas.',
      },
    ];

    const schema = faqSchema(items);
    expect(schema).not.toBeNull();
    expect(schema!['@context']).toBe('https://schema.org');
    expect(schema!['@type']).toBe('FAQPage');

    const entities = schema!.mainEntity as Array<Record<string, unknown>>;
    expect(entities).toHaveLength(2);
    expect(entities[0]).toEqual({
      '@type': 'Question',
      name: '¿Qué es el muro de cuerda?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Es una pared de escalada deportiva con rutas equipadas y cuerda.',
      },
    });
    expect(entities[1]).toEqual({
      '@type': 'Question',
      name: '¿Qué es el boulder?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Es escalada a baja altura sobre colchonetas de protección certificadas.',
      },
    });
  });

  it('builds breadcrumbSchema with 1 item for root and 2 items for all 7 subroutes', () => {
    const rootBreadcrumb = breadcrumbSchema('/', siteUrl);
    expect(rootBreadcrumb['@context']).toBe('https://schema.org');
    expect(rootBreadcrumb['@type']).toBe('BreadcrumbList');
    const rootItems = rootBreadcrumb.itemListElement as Array<Record<string, unknown>>;
    expect(rootItems).toHaveLength(1);
    expect(rootItems[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: `${siteUrl}/`,
    });

    const subroutes: Array<{ route: RoutePath; label: string }> = [
      { route: '/cursos', label: 'Cursos' },
      { route: '/espacios', label: 'Espacios' },
      { route: '/planes', label: 'Planes' },
      { route: '/danza-aerea', label: 'Danza Aérea' },
      { route: '/muro-movil', label: 'Muro Móvil' },
      { route: '/tienda-escalada-quito', label: 'Tienda de escalada en Quito' },
      { route: '/contacto', label: 'Contacto' },
    ];

    for (const { route, label } of subroutes) {
      const bc = breadcrumbSchema(route, siteUrl);
      const items = bc.itemListElement as Array<Record<string, unknown>>;
      expect(items).toHaveLength(2);
      expect(items[0]).toEqual({
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: `${siteUrl}/`,
      });
      expect(items[1]).toEqual({
        '@type': 'ListItem',
        position: 2,
        name: label,
        item: `${siteUrl}${route}`,
      });
    }
  });

  it('builds courseSchemas with offers excluded on pending prices, and offers emitted on confirmed prices (R-D3)', () => {
    const defaultSchemas = courseSchemas(business, siteUrl);
    expect(defaultSchemas).toHaveLength(3);

    for (const schema of defaultSchemas) {
      expect(schema['@context']).toBe('https://schema.org');
      expect(schema['@type']).toBe('Course');
      expect(schema.provider).toEqual({
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'La Colonia Centro Integral de Escalada',
      });
      expect(schema.offers).toBeUndefined();
    }

    const courseNames = defaultSchemas.map((s: JsonLd) => s.name);
    expect(courseNames).toContain('Curso Niños y Jóvenes');
    expect(courseNames).toContain('Curso Adultos');
    expect(courseNames).toContain('Vacacional de Escalada');

    // Cloned test: price confirmed on first course
    const cloned = structuredClone(business);
    cloned.courses[0].price.status = 'confirmed';

    const confirmedSchemas = courseSchemas(cloned, siteUrl);
    expect(confirmedSchemas[0].offers).toEqual({
      '@type': 'Offer',
      price: 90,
      priceCurrency: 'USD',
    });
    expect(confirmedSchemas[1].offers).toBeUndefined();
  });

  it('builds offerCatalogSchema returning null on default unknown offers, and OfferCatalog on confirmed price (AC-09, R-D3)', () => {
    expect(offerCatalogSchema(business)).toBeNull();

    const cloned = structuredClone(business);
    cloned.dayPass.price = {
      value: { amount: 12, currency: 'USD' },
      status: 'confirmed',
      source: 'tarifario-aprobado.md',
    };

    const catalog = offerCatalogSchema(cloned);
    expect(catalog).not.toBeNull();
    expect(catalog!['@context']).toBe('https://schema.org');
    expect(catalog!['@type']).toBe('OfferCatalog');
    expect(catalog!.name).toBe('Pases y Planes — La Colonia CIE');

    const items = catalog!.itemListElement as Array<Record<string, unknown>>;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBeGreaterThanOrEqual(1);
    expect(items[0]).toEqual({
      '@type': 'Offer',
      name: 'Pase diario',
      price: 12,
      priceCurrency: 'USD',
    });
  });

  it('builds serviceSchema and storeSchema adhering strictly to isSchemaEligible facts', () => {
    const aerialSchema = serviceSchema('danza-aerea', business, siteUrl);
    expect(aerialSchema).not.toBeNull();
    expect(aerialSchema!['@context']).toBe('https://schema.org');
    expect(aerialSchema!['@type']).toBe('Service');
    expect(aerialSchema!.name).toContain('Danza Aérea');
    expect(aerialSchema!.areaServed).toBe('Quito, Ecuador');
    expect(aerialSchema!.provider).toEqual({ '@id': `${siteUrl}/#organization` });
    expect(aerialSchema!.offers).toBeUndefined();

    const mobileWallSchema = serviceSchema('muro-movil', business, siteUrl);
    expect(mobileWallSchema).not.toBeNull();
    expect(mobileWallSchema!['@context']).toBe('https://schema.org');
    expect(mobileWallSchema!['@type']).toBe('Service');
    expect(mobileWallSchema!.name).toContain('Muro Móvil');
    expect(mobileWallSchema!.areaServed).toBe('Quito, Ecuador');
    expect(mobileWallSchema!.provider).toEqual({ '@id': `${siteUrl}/#organization` });
    expect(mobileWallSchema!.offers).toBeUndefined();

    const store = storeSchema(business, siteUrl);
    expect(store['@context']).toBe('https://schema.org');
    expect(store['@type']).toBe('Store');
    expect(store.name).toBe('La Colonia Outdoor Store');
    expect(store.url).toBe(`${siteUrl}/outdoor-store`);
    expect(store.parentOrganization).toEqual({ '@id': `${siteUrl}/#organization` });
    expect(store.keywords).toContain('pies de gato');
    expect(store.keywords).toContain('magnesio');
  });
});

describe('SPEC-W3A-03: Internal Linking Matrix (INTERNAL_LINKS in links.ts - SDD §3.4, R-S6, AC-16)', () => {
  const expectedRouteTargets: Record<RoutePath, RoutePath[]> = {
    '/': ['/cursos', '/planes', '/espacios', '/contacto', '/danza-aerea'],
    '/cursos': ['/planes', '/espacios', '/contacto'],
    '/espacios': ['/planes', '/muro-movil', '/tienda-escalada-quito', '/cursos'],
    '/planes': ['/cursos', '/contacto', '/espacios'],
    '/danza-aerea': ['/planes', '/contacto'],
    '/muro-movil': ['/espacios', '/contacto'],
    '/tienda-escalada-quito': ['/espacios', '/cursos', '/contacto'],
    '/contacto': ['/planes', '/cursos'],
  };

  it('defines all 8 routes matching exact required internal link target sets', () => {
    const definedRoutes = Object.keys(INTERNAL_LINKS) as RoutePath[];
    expect(definedRoutes.sort()).toEqual(Object.keys(expectedRouteTargets).sort());

    for (const [route, targets] of Object.entries(expectedRouteTargets)) {
      const links = INTERNAL_LINKS[route as RoutePath];
      expect(links).toBeDefined();
      const actualTargets = links.map((l: InternalLink) => l.to);
      expect(actualTargets).toEqual(targets);
    }
  });

  it('adversarial check: enforces descriptive Spanish anchors (>= 8 chars), rejects generic phrases and banned words (R-C3)', () => {
    const genericPhrases = ['clic aquí', 'click aquí', 'ver más', 'más información', 'ingresa aquí'];
    const bannedTokens = [
      'magnesia',
      'soga',
      'parchar',
      'finde',
      'somos la bomba',
      'brutal',
      'mega bonus',
      '/pax',
      'cero riesgos',
      'completamente seguro',
      'premium',
      'tenés',
      'querés',
      'sumate',
      'reservá',
    ];

    for (const [, rawLinks] of Object.entries(INTERNAL_LINKS)) {
      const links = rawLinks as InternalLink[];
      expect(links.length).toBeGreaterThan(0);

      for (const link of links) {
        expect(typeof link.anchor).toBe('string');
        expect(link.anchor.trim().length).toBeGreaterThanOrEqual(8);
        expect(typeof link.context).toBe('string');
        expect(link.context.trim().length).toBeGreaterThanOrEqual(10);

        const lowerAnchor = link.anchor.toLowerCase();
        for (const generic of genericPhrases) {
          expect(lowerAnchor).not.toContain(generic);
        }

        const combinedText = `${link.anchor} ${link.context}`.toLowerCase();
        for (const token of bannedTokens) {
          expect(combinedText).not.toContain(token.toLowerCase());
        }
      }
    }
  });
});

describe('SPEC-W3A-04: GEO Crawl Assets (robots.txt & llms.txt.ts - R-S3, R-S4, AC-12, AC-13)', () => {
  it('verifies public/robots.txt contains required AI bots, search engines, Allow: / and sitemap directive (AC-12)', () => {
    const robotsPath = resolve(siteRoot, 'public/robots.txt');
    expect(existsSync(robotsPath)).toBe(true);

    const content = readFileSync(robotsPath, 'utf-8');
    const requiredAgents = [
      'User-agent: GPTBot',
      'User-agent: OAI-SearchBot',
      'User-agent: PerplexityBot',
      'User-agent: Google-Extended',
      'User-agent: ClaudeBot',
      'User-agent: Googlebot',
      'User-agent: Bingbot',
      'User-agent: *',
    ];

    for (const agent of requiredAgents) {
      expect(content).toContain(agent);
    }

    expect(content).toContain('Allow: /');
    expect(content).toContain('Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml');
  });

  it('builds llms.txt containing all 8 canonical URLs, confirmed facts, and strictly excluding pending/unknown facts (AC-13)', () => {
    const llmsContent = buildLlmsTxt(business, siteUrl);

    const canonicalRoutes: RoutePath[] = [
      '/',
      '/cursos',
      '/espacios',
      '/planes',
      '/danza-aerea',
      '/muro-movil',
      '/tienda-escalada-quito',
      '/contacto',
    ];

    for (const route of canonicalRoutes) {
      const expectedUrl = `${siteUrl}${route === '/' ? '/' : route}`;
      expect(llmsContent).toContain(expectedUrl);
    }

    // Confirmed facts present
    expect(llmsContent).toContain('La Colonia Centro Integral de Escalada');
    expect(llmsContent).toContain('Av. República N35-231 y Francisco Hernández');
    expect(llmsContent).toContain('+593999201024');
    expect(llmsContent).toContain('Quito');

    // Strict exclusion of pending schedule times (AC-13)
    const pendingHoursTokens = ['08:00', '22:00', '21:00', '18:00'];
    for (const token of pendingHoursTokens) {
      expect(llmsContent).not.toContain(token);
    }

    // Strict exclusion of pending course prices (AC-13)
    const pendingPriceTokens = ['$90', '$110', '$25', '90 USD', '110 USD', '25 USD', '90 dólares', '110 dólares'];
    for (const token of pendingPriceTokens) {
      expect(llmsContent).not.toContain(token);
    }

    // Zero unverified placeholders
    expect(llmsContent).not.toContain('[validar]');
    expect(llmsContent.toLowerCase()).not.toContain('undefined');
    expect(llmsContent.toLowerCase()).not.toContain('null');
  });

  it('serves GET endpoint in llms.txt.ts returning text/plain Response identical to buildLlmsTxt output', async () => {
    const fakeContext = {
      site: new URL(siteUrl),
    } as unknown as Parameters<typeof getLlmsTxt>[0];

    const response = await getLlmsTxt(fakeContext);
    expect(response).toBeInstanceOf(Response);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/plain');

    const bodyText = await response.text();
    expect(bodyText).toBe(buildLlmsTxt(business, siteUrl));
  });
});

describe('SPEC-W3A-05: Brand SVG Assets (site/src/assets/brand/*.svg - P2-1)', () => {
  const brandSvgs = [
    'src/assets/brand/isotipo-color.svg',
    'src/assets/brand/isotipo-line.svg',
    'src/assets/brand/isotipo-line-light.svg',
    'src/assets/brand/mascota.svg',
  ];

  it('verifies all 4 brand SVG assets exist, are non-empty and contain valid svg elements', () => {
    for (const relativePath of brandSvgs) {
      const fullPath = resolve(siteRoot, relativePath);
      expect(existsSync(fullPath)).toBe(true);

      const stats = statSync(fullPath);
      expect(stats.size).toBeGreaterThan(0);

      const content = readFileSync(fullPath, 'utf-8');
      expect(content).toContain('<svg');
      expect(content).toContain('</svg>');
    }
  });
});

describe('SPEC-W3A-06: Astro Component Library Structural & WCAG Contracts (components/*.astro - SDD §2.2, §2.3, §4.2)', () => {
  const components = [
    'SeoHead.astro',
    'Header.astro',
    'Footer.astro',
    'NapBlock.astro',
    'WhatsAppCta.astro',
    'Faq.astro',
    'PriceTable.astro',
    'Card.astro',
    'EquipoSeguridad.astro',
    'Hero.astro',
    'FactBlock.astro',
    'Gallery.astro',
  ];

  it('verifies all 12 component files exist in site/src/components/', () => {
    for (const comp of components) {
      const compPath = resolve(siteRoot, 'src/components', comp);
      expect(existsSync(compPath)).toBe(true);
    }
  });

  it('verifies SeoHead.astro implements Open Graph, Twitter cards, and application/ld+json tags', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/SeoHead.astro'), 'utf-8');
    expect(content).toContain('export interface Props');
    expect(content).toContain('og:title');
    expect(content).toContain('og:description');
    expect(content).toContain('og:image');
    expect(content).toContain('og:locale');
    expect(content).toContain('twitter:card');
    expect(content).toContain('twitter:title');
    expect(content).toContain('application/ld+json');
  });

  it('verifies Header.astro implements accessible navigation, menu button attributes and compact toggle script (R-E1, AC-19)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/Header.astro'), 'utf-8');
    expect(content).toContain('<nav');
    expect(content).toContain('aria-label');
    expect(content).toContain('aria-expanded');
    expect(content).toContain('aria-controls');

    const subroutes: RoutePath[] = [
      '/cursos',
      '/espacios',
      '/planes',
      '/danza-aerea',
      '/muro-movil',
      '/tienda-escalada-quito',
      '/contacto',
    ];
    for (const sub of subroutes) {
      expect(content).toContain(sub);
    }

    const scriptMatch = content.match(/<script[\s\S]*?<\/script>/i);
    expect(scriptMatch).not.toBeNull();
    if (scriptMatch) {
      const scriptBytes = Buffer.byteLength(scriptMatch[0], 'utf-8');
      expect(scriptBytes).toBeLessThan(2048);
    }
  });

  it('verifies Footer.astro includes NapBlock, official stacked slogan, rel="noopener" and WhatsApp FAB (R-C5)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/Footer.astro'), 'utf-8');
    expect(content).toContain('NapBlock');
    expect(content).toContain('VIVE');
    expect(content).toContain('RESPIRA');
    expect(content).toContain('ESCALA');
    expect(content).toContain('REPITE');
    expect(content).toContain('rel="noopener"');
    expect(content).toContain('variant="fab"');
  });

  it('verifies NapBlock.astro renders hours pending notice conditionally without hardcoded phone literals (R-D1, R-D7, AC-06)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/NapBlock.astro'), 'utf-8');
    expect(content).toContain('export interface Props');
    expect(content).toContain('isRenderable');
    expect(content).toContain('pendiente de confirmación');
    expect(content).not.toContain('0999201024');
    expect(content).not.toContain('+593999201024');
  });

  it('verifies WhatsAppCta.astro invokes buildWhatsAppLink, has (abre WhatsApp) aria-label and >= 44px touch targets (WCAG A-08, A-10)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/WhatsAppCta.astro'), 'utf-8');
    expect(content).toContain('buildWhatsAppLink');
    expect(content).toContain('(abre WhatsApp)');
    expect(content).toContain('44px');
  });

  it('verifies Faq.astro implements accessible native details/summary accordion elements (WCAG A-05, ODR-006)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/Faq.astro'), 'utf-8');
    expect(content).toContain('<details');
    expect(content).toContain('<summary');
    expect(content).toContain('faq-item');
    expect(content).toContain('faq-question');
  });

  it('verifies PriceTable.astro filters through isRenderable and implements accessible table markup and mobile view (WCAG A-07, SDD §2.2)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/PriceTable.astro'), 'utf-8');
    expect(content).toContain('isRenderable');
    expect(content).toContain('<table');
    expect(content).toContain('<caption');
    expect(content).toContain('scope="col"');
    expect(content).toContain('<dl');
    expect(content).toContain('pendiente de confirmación');
  });

  it('verifies EquipoSeguridad.astro gates template strictly on allRenderable with zero output when unverified (R-D5, AC-07, AC-08)', () => {
    const content = readFileSync(resolve(siteRoot, 'src/components/EquipoSeguridad.astro'), 'utf-8');
    expect(content).toContain('allRenderable');
    expect(content).toContain('Equipo y seguridad');
  });

  it('verifies Hero.astro renders single h1 element and FactBlock/Gallery implement semantic containers (WCAG A-02, A-06, R-C8)', () => {
    const heroContent = readFileSync(resolve(siteRoot, 'src/components/Hero.astro'), 'utf-8');
    const h1Count = (heroContent.match(/<h1\b/g) || []).length;
    expect(h1Count).toBe(1);

    const factBlockContent = readFileSync(resolve(siteRoot, 'src/components/FactBlock.astro'), 'utf-8');
    expect(factBlockContent).toContain('<aside');

    const galleryContent = readFileSync(resolve(siteRoot, 'src/components/Gallery.astro'), 'utf-8');
    expect(galleryContent).toContain('loading="lazy"');
    expect(galleryContent).toContain('decoding="async"');
  });
});

describe('SPEC-W3A-07: Zero Technical Debt, Banned Vocabulary & Legacy Phone Perimeter (R-C3, R-E4, AC-02, AC-10)', () => {
  const targetFiles = [
    'src/lib/seo.ts',
    'src/data/links.ts',
    'src/pages/llms.txt.ts',
    'src/components/SeoHead.astro',
    'src/components/Header.astro',
    'src/components/Footer.astro',
    'src/components/NapBlock.astro',
    'src/components/WhatsAppCta.astro',
    'src/components/Faq.astro',
    'src/components/PriceTable.astro',
    'src/components/Card.astro',
    'src/components/EquipoSeguridad.astro',
    'src/components/Hero.astro',
    'src/components/FactBlock.astro',
    'src/components/Gallery.astro',
  ];

  it('verifies zero occurrences of : any or as any across all Wave 3A files', () => {
    for (const relativePath of targetFiles) {
      const fullPath = resolve(siteRoot, relativePath);
      expect(existsSync(fullPath)).toBe(true);

      const content = readFileSync(fullPath, 'utf-8');
      expect(content).not.toMatch(/:\s*any\b/);
      expect(content).not.toMatch(/\bas\s+any\b/);
    }
  });

  it('verifies zero occurrences of forbidden legacy hex colors in Wave 3A files', () => {
    const forbiddenHexes = ['#FFDC00', '#E05B2B', '#D4A373', '#0C0E12', '#FF6B35'];

    for (const relativePath of targetFiles) {
      const fullPath = resolve(siteRoot, relativePath);
      expect(existsSync(fullPath)).toBe(true);

      const content = readFileSync(fullPath, 'utf-8').toUpperCase();
      for (const hex of forbiddenHexes) {
        expect(content).not.toContain(hex);
      }
    }
  });

  it('verifies zero occurrences of banned vocabulary in Wave 3A files (R-C3, AC-02)', () => {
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
      'podés',
      'sumate',
      'anotate',
      'reservá',
    ];

    for (const relativePath of targetFiles) {
      const fullPath = resolve(siteRoot, relativePath);
      expect(existsSync(fullPath)).toBe(true);

      const content = readFileSync(fullPath, 'utf-8').toLowerCase();
      for (const word of bannedWords) {
        expect(content).not.toContain(word.toLowerCase());
      }
    }
  });

  it('verifies zero occurrences of legacy phone numbers in Wave 3A files (AC-10)', () => {
    const bannedPhones = ['98 319 4361', '98 471 9495', '983194361', '984719495'];

    for (const relativePath of targetFiles) {
      const fullPath = resolve(siteRoot, relativePath);
      expect(existsSync(fullPath)).toBe(true);

      const content = readFileSync(fullPath, 'utf-8');
      for (const phone of bannedPhones) {
        expect(content).not.toContain(phone);
      }
    }
  });
});

describe('SPEC-V2-W2-01: SEO Schema Builders (gymWithStoreSchema & Breadcrumbs)', () => {
  it('exports gymWithStoreSchema returning ExerciseGym with nested SportingGoodsStore department', () => {
    expect(typeof (seo as Record<string, unknown>).gymWithStoreSchema).toBe('function');
    const { gymWithStoreSchema } = seo as any;
    const schema = gymWithStoreSchema(business, siteUrl);

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('ExerciseGym');
    expect(schema.name).toBe('La Colonia Centro Integral de Escalada');
    expect(schema.url).toBe(`${siteUrl}/`);
    expect(schema.telephone).toBe('+593999201024');

    const address = schema.address as Record<string, unknown>;
    expect(address['@type']).toBe('PostalAddress');
    expect(address.addressLocality).toBe('Quito');
    expect(address.addressCountry).toBe('EC');

    const dept = schema.department as Record<string, unknown>;
    expect(dept).toBeDefined();
    expect(dept['@type']).toBe('SportingGoodsStore');
    expect(dept.url).toBe(`${siteUrl}/tienda-escalada-quito`);
    expect(dept.telephone).toBe('+593999201024');
    expect(dept.address).toEqual(address);
    expect(dept.keywords).toContain('pies de gato, magnesio, arneses, cuerdas y mosquetones');

    // Zero Product or Offer nodes on store schema
    expect(schema.offers).toBeUndefined();
    expect(dept.offers).toBeUndefined();
    expect(schema.products).toBeUndefined();
    expect(dept.products).toBeUndefined();

    const rawString = JSON.stringify(schema);
    expect(rawString).not.toContain('"@type":"Product"');
    expect(rawString).not.toContain('"@type":"Offer"');
  });

  it('builds breadcrumbSchema for /tienda-escalada-quito returning Position 2 "Tienda de escalada en Quito"', () => {
    const bc = breadcrumbSchema('/tienda-escalada-quito', siteUrl);
    expect(bc['@context']).toBe('https://schema.org');
    expect(bc['@type']).toBe('BreadcrumbList');

    const items = bc.itemListElement as Array<Record<string, unknown>>;
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: `${siteUrl}/`,
    });
    expect(items[1]).toEqual({
      '@type': 'ListItem',
      position: 2,
      name: 'Tienda de escalada en Quito',
      item: `${siteUrl}/tienda-escalada-quito`,
    });
  });
});

describe('SPEC-V2-W2-02: GEO llms.txt & Crawl Assets', () => {
  it('builds llms.txt containing the exact physical store line and zero "Outdoor Store" occurrences', () => {
    const llmsContent = buildLlmsTxt(business, siteUrl);

    const expectedStoreLine =
      'Tienda de escalada (física, dentro del gimnasio; sin tienda online): pies de gato, magnesio, arneses, cuerdas y mosquetones — https://lacolonia.yurakchalen.com/tienda-escalada-quito';
    expect(llmsContent).toContain(expectedStoreLine);

    expect(llmsContent).toContain(`${siteUrl}/tienda-escalada-quito`);
    expect(llmsContent).not.toContain(`${siteUrl}/outdoor-store`);
    expect(llmsContent.toLowerCase()).not.toContain('outdoor store');
  });
});

describe('SPEC-V2-W2-03: Header Component APG Disclosure & Semantics (Header.astro)', () => {
  it('imports HEADER_NAV and HEADER_CTA from ../data/navigation', () => {
    const headerPath = resolve(siteRoot, 'src/components/Header.astro');
    expect(existsSync(headerPath)).toBe(true);
    const content = readFileSync(headerPath, 'utf-8');

    expect(content).toMatch(/import\s+.*HEADER_NAV.*from\s+['"].*data\/navigation['"]/);
    expect(content).toMatch(/import\s+.*HEADER_CTA.*from\s+['"].*data\/navigation['"]/);
  });

  it('implements APG disclosure button for "Escalar" with aria-expanded and aria-controls', () => {
    const headerPath = resolve(siteRoot, 'src/components/Header.astro');
    const content = readFileSync(headerPath, 'utf-8');

    expect(content).toContain('aria-expanded');
    expect(content).toContain('aria-controls');
    expect(content).toMatch(/<button[^>]*class="[^"]*nav-disclosure[^"]*"[^>]*>/i);
    expect(content).toContain('Escalar');
  });

  it('renders sublinks containing /cursos, /planes, /espacios, /tienda-escalada-quito', () => {
    const headerPath = resolve(siteRoot, 'src/components/Header.astro');
    const content = readFileSync(headerPath, 'utf-8');

    expect(content).toContain('/cursos');
    expect(content).toContain('/planes');
    expect(content).toContain('/espacios');
    expect(content).toContain('/tienda-escalada-quito');
    expect(content).not.toContain('/outdoor-store');
  });

  it('renders Contacto CTA linking to /contacto and zero links to home "/" in main-nav', () => {
    const headerPath = resolve(siteRoot, 'src/components/Header.astro');
    const content = readFileSync(headerPath, 'utf-8');

    expect(content).toContain('href="/contacto"');
    expect(content).toContain('Contacto');

    const navMatch = content.match(/<nav[\s\S]*?<\/nav>/i);
    expect(navMatch).not.toBeNull();
    if (navMatch) {
      expect(navMatch[0]).not.toMatch(/href="\/"[^>]*>\s*Inicio/i);
      expect(navMatch[0]).not.toMatch(/>\s*Inicio\s*<\/a>/i);
    }
  });

  it('keeps header script size strictly under 2048 bytes uncompressed', () => {
    const headerPath = resolve(siteRoot, 'src/components/Header.astro');
    const content = readFileSync(headerPath, 'utf-8');

    const scriptMatch = content.match(/<script[\s\S]*?<\/script>/i);
    expect(scriptMatch).not.toBeNull();
    if (scriptMatch) {
      const scriptBytes = Buffer.byteLength(scriptMatch[0], 'utf-8');
      expect(scriptBytes).toBeLessThan(2048);
    }
  });
});

describe('SPEC-V2-W2-04: Footer Component Sitemap (Footer.astro)', () => {
  it('imports FOOTER_SITEMAP from ../data/navigation', () => {
    const footerPath = resolve(siteRoot, 'src/components/Footer.astro');
    expect(existsSync(footerPath)).toBe(true);
    const content = readFileSync(footerPath, 'utf-8');

    expect(content).toMatch(/import\s+.*FOOTER_SITEMAP.*from\s+['"].*data\/navigation['"]/);
  });

  it('renders site map links to all 8 routes including /tienda-escalada-quito and excluding /outdoor-store', () => {
    const footerPath = resolve(siteRoot, 'src/components/Footer.astro');
    const content = readFileSync(footerPath, 'utf-8');

    const expectedRoutes = [
      '/',
      '/cursos',
      '/planes',
      '/espacios',
      '/tienda-escalada-quito',
      '/danza-aerea',
      '/muro-movil',
      '/contacto',
    ];
    for (const route of expectedRoutes) {
      expect(content).toContain(route);
    }
    expect(content).not.toContain('/outdoor-store');
  });

  it('renders official stacked slogan VIVE, RESPIRA, ESCALA, REPITE', () => {
    const footerPath = resolve(siteRoot, 'src/components/Footer.astro');
    const content = readFileSync(footerPath, 'utf-8');

    expect(content).toContain('VIVE');
    expect(content).toContain('RESPIRA');
    expect(content).toContain('ESCALA');
    expect(content).toContain('REPITE');
  });
});

describe('SPEC-V2-W2-05: RockShape Component Structure (RockShape.astro)', () => {
  it('verifies site/src/components/RockShape.astro exists on disk', () => {
    const rockShapePath = resolve(siteRoot, 'src/components/RockShape.astro');
    expect(existsSync(rockShapePath)).toBe(true);
  });

  it('applies --border-radius-blob token, 4px border, and playful shadow', () => {
    const rockShapePath = resolve(siteRoot, 'src/components/RockShape.astro');
    if (!existsSync(rockShapePath)) {
      expect(existsSync(rockShapePath)).toBe(true);
      return;
    }
    const content = readFileSync(rockShapePath, 'utf-8');

    expect(content).toContain('var(--border-radius-blob)');
    expect(content).toContain('border: 4px solid var(--color-charcoal)');
    expect(content).toContain('var(--shadow-playful)');
    expect(content).toContain('overflow: hidden');
  });

  it('supports hero variant with --border-radius-blob-hero and height clamp', () => {
    const rockShapePath = resolve(siteRoot, 'src/components/RockShape.astro');
    if (!existsSync(rockShapePath)) {
      expect(existsSync(rockShapePath)).toBe(true);
      return;
    }
    const content = readFileSync(rockShapePath, 'utf-8');

    expect(content).toContain('var(--border-radius-blob-hero)');
    expect(content).toContain('clamp(');
  });
});

describe('SPEC-V2-W2-06: Breadcrumb Component Structure (Breadcrumb.astro)', () => {
  it('verifies site/src/components/Breadcrumb.astro exists on disk', () => {
    const breadcrumbPath = resolve(siteRoot, 'src/components/Breadcrumb.astro');
    expect(existsSync(breadcrumbPath)).toBe(true);
  });

  it('renders landmark nav with aria-label="Migas de pan" and ol breadcrumb-list', () => {
    const breadcrumbPath = resolve(siteRoot, 'src/components/Breadcrumb.astro');
    if (!existsSync(breadcrumbPath)) {
      expect(existsSync(breadcrumbPath)).toBe(true);
      return;
    }
    const content = readFileSync(breadcrumbPath, 'utf-8');

    expect(content).toContain('aria-label="Migas de pan"');
    expect(content).toContain('<ol');
    expect(content).toContain('breadcrumb');
  });
});

describe('SPEC-V2-W2-07: Card Climb Motion & Global Section Colors (Card.astro & global.css)', () => {
  it('verifies Card.astro implements transition and hover/focus transform translateY(-5px) rotate(-1deg)', () => {
    const cardPath = resolve(siteRoot, 'src/components/Card.astro');
    expect(existsSync(cardPath)).toBe(true);
    const content = readFileSync(cardPath, 'utf-8');

    expect(content).toContain('transition: transform .3s ease');
    expect(content).toContain('translateY(-5px) rotate(-1deg)');
  });

  it('verifies global.css defines .bg-dark, .bg-yellow, and .bg-alt section utilities', () => {
    const globalCssPath = resolve(siteRoot, 'src/styles/global.css');
    expect(existsSync(globalCssPath)).toBe(true);
    const content = readFileSync(globalCssPath, 'utf-8');

    expect(content).toContain('.bg-dark');
    expect(content).toContain('.bg-yellow');
    expect(content).toContain('.bg-alt');
  });
});
