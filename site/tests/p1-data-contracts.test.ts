import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { business } from '../src/data/business';
import type { Fact, Business, Course, Offer, MissingFactEntry } from '../src/data/types';
import {
  isRenderable,
  isSchemaEligible,
  allRenderable,
  getFactByPath,
  buildMissingFactsReport,
} from '../src/lib/facts';
import { buildWhatsAppLink, type WaContext } from '../src/lib/whatsapp';
import {
  ROUTE_ENUM,
  pageFrontmatterSchema,
  faqCollectionSchema,
  faqItemSchema,
  collections,
} from '../src/content.config';
import { INTERNAL_LINKS } from '../src/data/links';

const siteRoot = resolve(import.meta.dirname, '..');

describe('SPEC-P1-01: Canonical Business Truth & Initial Fact Statuses (business.ts)', () => {
  it('exports canonical NAP metadata with confirmed status and valid values', () => {
    expect(business.nap.legalName.value).toBe('La Colonia Centro Integral de Escalada');
    expect(business.nap.legalName.status).toBe('confirmed');

    expect(business.nap.shortName.value).toBe('La Colonia CIE');
    expect(business.nap.shortName.status).toBe('confirmed');

    expect(business.nap.streetAddress.value).toBe('Av. República N35-231 y Francisco Hernández');
    expect(business.nap.streetAddress.status).toBe('confirmed');

    expect(business.nap.landmark.value).toBe('frente a Plaza de las Américas');
    expect(business.nap.landmark.status).toBe('confirmed');

    expect(business.nap.locality.value).toBe('Quito');
    expect(business.nap.locality.status).toBe('confirmed');

    expect(business.nap.country.value).toBe('EC');
    expect(business.nap.country.status).toBe('confirmed');

    expect(business.nap.phoneE164.value).toBe('+593999201024');
    expect(business.nap.phoneE164.status).toBe('confirmed');

    expect(business.nap.whatsappE164.value).toBe('+593999201024');
    expect(business.nap.whatsappE164.status).toBe('confirmed');

    expect(business.nap.instagram.value).toBe('https://www.instagram.com/lacolonia.cie/');
    expect(business.nap.instagram.status).toBe('confirmed');

    expect(business.nap.sameAs.value).toContain('https://www.instagram.com/lacolonia.cie/');
    expect(business.nap.sameAs.status).toBe('confirmed');

    expect(business.nap.geo.status).toBe('unknown');
    expect(business.nap.geo.value).toBeUndefined();
  });

  it('exports operational hours with status pending across 3 distinct slots (OD-05, AC-06)', () => {
    expect(business.hours.status).toBe('pending');
    expect(business.hours.value).toBeDefined();
    expect(Array.isArray(business.hours.value)).toBe(true);
    expect(business.hours.value).toHaveLength(3);

    const [slot1, slot2, slot3] = business.hours.value!;
    expect(slot1).toEqual({ days: ['Mo', 'Tu', 'We', 'Th'], opens: '08:00', closes: '22:00' });
    expect(slot2).toEqual({ days: ['Fr'], opens: '08:00', closes: '21:00' });
    expect(slot3).toEqual({ days: ['Sa', 'Su'], opens: '09:00', closes: '18:00' });
  });

  it('exports confirmed features (ropeWall, autoBelay, boulder, trainingZone) (OD-06)', () => {
    expect(business.features.ropeWall).toEqual({
      value: true,
      status: 'confirmed',
      source: 'OD-06',
    });
    expect(business.features.autoBelay).toEqual({
      value: true,
      status: 'confirmed',
      source: 'OD-06',
    });
    expect(business.features.boulder).toEqual({
      value: true,
      status: 'confirmed',
      source: 'SDD §2.2',
    });
    expect(business.features.trainingZone).toEqual({
      value: true,
      status: 'confirmed',
      source: 'SDD §2.2',
    });
  });

  it('marks unverified features and safety boundaries as unknown with undefined value (R-D2, R-D4, AC-07, AC-09)', () => {
    expect(business.features.ropeWallHeightM.status).toBe('unknown');
    expect(business.features.ropeWallHeightM.value).toBeUndefined();

    expect(business.features.slackline.status).toBe('unknown');
    expect(business.features.slackline.value).toBeUndefined();

    expect(business.features.restaurant.status).toBe('unknown');
    expect(business.features.restaurant.value).toBeUndefined();

    expect(business.features.outdoorWall.status).toBe('unknown');
    expect(business.features.outdoorWall.value).toBeUndefined();

    expect(business.dayPass.price.status).toBe('unknown');
    expect(business.dayPass.price.value).toBeUndefined();
    expect(business.dayPass.includes.status).toBe('unknown');
    expect(business.dayPass.includes.value).toBeUndefined();

    expect(business.firstVisit.price.status).toBe('unknown');
    expect(business.firstVisit.price.value).toBeUndefined();
    expect(business.firstVisit.description.status).toBe('unknown');
    expect(business.firstVisit.conditions.status).toBe('unknown');

    expect(business.gear.brands.status).toBe('unknown');
    expect(business.gear.brands.value).toBeUndefined();
    expect(business.gear.lastRenewal.status).toBe('unknown');
    expect(business.gear.lastRenewal.value).toBeUndefined();
    expect(business.gear.inspectionFrequency.status).toBe('unknown');
    expect(business.gear.inspectionFrequency.value).toBeUndefined();
  });

  it('exports courses with verified pricing and age ranges while marking unverified fields unknown', () => {
    expect(business.courses).toHaveLength(3);

    const ninos = business.courses.find((c: Course) => c.id === 'ninos');
    expect(ninos).toBeDefined();
    expect(ninos!.name).toBe('Curso Niños y Jóvenes');
    expect(ninos!.ageRange).toEqual({
      value: { min: 5, max: 15 },
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(ninos!.classesPerMonth).toEqual({
      value: { min: 8, max: 12 },
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(ninos!.price).toEqual({
      value: { amount: 90, currency: 'USD', unit: 'por mes' },
      status: 'pending',
      source: 'SDD §3.2 social media',
    });
    expect(ninos!.includes.status).toBe('confirmed');
    expect(ninos!.includes.value).toContain('Equipo certificado Petzl (arnés, pies de gato y casco)');
    expect(ninos!.openAccess.status).toBe('unknown');
    expect(ninos!.openAccess.value).toBeUndefined();
    expect(ninos!.outdoorRule.status).toBe('confirmed');

    const adultos = business.courses.find((c: Course) => c.id === 'adultos');
    expect(adultos).toBeDefined();
    expect(adultos!.name).toBe('Curso Adultos');
    expect(adultos!.ageRange).toEqual({
      value: { min: 16 },
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(adultos!.classesPerMonth).toEqual({
      value: { min: 8, max: 12 },
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(adultos!.price).toEqual({
      value: { amount: 110, currency: 'USD', unit: 'por mes' },
      status: 'pending',
      source: 'SDD §3.2 social media',
    });
    expect(adultos!.openAccess).toEqual({
      value: true,
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(adultos!.outdoorRule).toEqual({
      value: 'Salida a roca natural incluida',
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });

    const vacacional = business.courses.find((c: Course) => c.id === 'vacacional');
    expect(vacacional).toBeDefined();
    expect(vacacional!.name).toBe('Vacacional de Escalada');
    expect(vacacional!.price).toEqual({
      value: { amount: 25, currency: 'USD', unit: 'por persona' },
      status: 'pending',
      source: 'SDD §3.2 social media',
    });
    expect(vacacional!.ageRange.status).toBe('unknown');
    expect(vacacional!.classesPerMonth.status).toBe('unknown');
    expect(vacacional!.includes.status).toBe('unknown');
    expect(vacacional!.openAccess.status).toBe('unknown');
    expect(vacacional!.outdoorRule.status).toBe('unknown');
  });

  it('exports promo offers and annual plans with pending/unknown contract shapes', () => {
    expect(business.promos).toHaveLength(4);
    const promoIds = business.promos.map((p: Offer) => p.id);
    expect(promoIds).toEqual(['lunes-2x1', 'jueves-chicas', 'viernes-escalada', 'paquete-familiar']);

    for (const promo of business.promos) {
      expect(promo.description.status).toBe('unknown');
      expect(promo.price.status).toBe('unknown');
      expect(promo.conditions.status).toBe('unknown');
    }

    expect(business.annualPlans).toEqual([]);
  });

  it('exports aerial dance discipline truth with pending/unknown schedule and pricing', () => {
    expect(business.aerial.disciplines).toEqual({
      value: ['telas', 'lira'],
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    });
    expect(business.aerial.trialClass).toEqual({
      value: true,
      status: 'confirmed',
      source: 'SDD §2.1',
    });
    expect(business.aerial.schedule.status).toBe('unknown');
    expect(business.aerial.schedule.value).toBeUndefined();
    expect(business.aerial.price.status).toBe('unknown');
    expect(business.aerial.price.value).toBeUndefined();
    expect(business.aerial.minAge.status).toBe('unknown');
    expect(business.aerial.minAge.value).toBeUndefined();
  });

  it('exports mobile wall service fields as unknown pending commercial validation', () => {
    expect(business.mobileWall.heightM.status).toBe('unknown');
    expect(business.mobileWall.footprintM.status).toBe('unknown');
    expect(business.mobileWall.lanes.status).toBe('unknown');
    expect(business.mobileWall.peoplePerHour.status).toBe('unknown');
    expect(business.mobileWall.includesInstructors.status).toBe('unknown');
    expect(business.mobileWall.insurance.status).toBe('unknown');
    expect(business.mobileWall.invoice.status).toBe('unknown');
    expect(business.mobileWall.priceFrom.status).toBe('unknown');
  });

  it('exports store gear categories while keeping inventory brands unknown', () => {
    expect(business.store.categories).toEqual({
      value: ['pies de gato', 'magnesio', 'arneses', 'cuerdas y mosquetones'],
      status: 'confirmed',
      source: 'OD-06 / SDD §3.5',
    });
    expect(business.store.brands.status).toBe('unknown');
    expect(business.store.brands.value).toBeUndefined();
    expect(business.store.sizeTrial.status).toBe('unknown');
    expect(business.store.shipping.status).toBe('unknown');
  });

  it('adversarial perimeter: rejects banned vocabulary in raw source (R-C3, AC-02)', () => {
    const businessPath = resolve(siteRoot, 'src/data/business.ts');
    const whatsappPath = resolve(siteRoot, 'src/lib/whatsapp.ts');

    expect(existsSync(businessPath)).toBe(true);
    expect(existsSync(whatsappPath)).toBe(true);

    const combinedSource = `${readFileSync(businessPath, 'utf-8')}\n${readFileSync(whatsappPath, 'utf-8')}`.toLowerCase();

    const bannedTokens = [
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

    for (const token of bannedTokens) {
      expect(combinedSource).not.toContain(token.toLowerCase());
    }
  });

  it('adversarial perimeter: rejects legacy phone numbers in raw source (AC-10)', () => {
    const businessPath = resolve(siteRoot, 'src/data/business.ts');
    const whatsappPath = resolve(siteRoot, 'src/lib/whatsapp.ts');

    expect(existsSync(businessPath)).toBe(true);
    expect(existsSync(whatsappPath)).toBe(true);

    const combinedSource = `${readFileSync(businessPath, 'utf-8')}\n${readFileSync(whatsappPath, 'utf-8')}`;

    const bannedPhones = ['98 319 4361', '98 471 9495', '983194361', '984719495'];
    for (const phone of bannedPhones) {
      expect(combinedSource).not.toContain(phone);
    }
  });
});

describe('SPEC-P1-02: Fact Guards (isRenderable, isSchemaEligible, allRenderable)', () => {
  it('evaluates isRenderable correctly across confirmed, pending, unknown, and boundary states (R-D2)', () => {
    expect(isRenderable({ value: 'Quito', status: 'confirmed' })).toBe(true);
    expect(isRenderable({ value: 90, status: 'pending' })).toBe(true);
    expect(isRenderable({ value: 0, status: 'confirmed' })).toBe(true);
    expect(isRenderable({ value: false, status: 'confirmed' })).toBe(true);
    expect(isRenderable({ value: '', status: 'confirmed' })).toBe(true);
    expect(isRenderable(business.hours)).toBe(true);

    expect(isRenderable({ status: 'unknown' })).toBe(false);
    expect(isRenderable({ value: 'leaked', status: 'unknown' })).toBe(false);
    expect(isRenderable({ value: undefined, status: 'confirmed' })).toBe(false);
    expect(isRenderable({ value: null as any, status: 'confirmed' })).toBe(false);
    expect(isRenderable({ value: undefined, status: 'pending' })).toBe(false);
    expect(isRenderable(undefined)).toBe(false);
    expect(isRenderable(null)).toBe(false);
  });

  it('evaluates isSchemaEligible strictly requiring confirmed status with defined value (R-D3, AC-06)', () => {
    expect(isSchemaEligible({ value: 'Quito', status: 'confirmed' })).toBe(true);
    expect(isSchemaEligible({ value: 123, status: 'confirmed' })).toBe(true);
    expect(isSchemaEligible({ value: false, status: 'confirmed' })).toBe(true);
    expect(isSchemaEligible(business.nap.phoneE164)).toBe(true);

    expect(isSchemaEligible(business.hours)).toBe(false);
    expect(isSchemaEligible({ value: 90, status: 'pending' })).toBe(false);
    expect(isSchemaEligible({ status: 'unknown' })).toBe(false);
    expect(isSchemaEligible({ value: 'leaked', status: 'unknown' })).toBe(false);
    expect(isSchemaEligible({ value: undefined, status: 'confirmed' })).toBe(false);
    expect(isSchemaEligible(undefined)).toBe(false);
    expect(isSchemaEligible(null)).toBe(false);
  });

  it('evaluates allRenderable and enforces the Equipo y Seguridad gate (R-D5, AC-07, AC-08)', () => {
    expect(
      allRenderable(
        business.gear.brands,
        business.gear.lastRenewal,
        business.gear.inspectionFrequency
      )
    ).toBe(false);

    expect(
      allRenderable(
        { value: ['Petzl'], status: 'confirmed' },
        { value: '2026-01-15', status: 'confirmed' },
        { value: 'Mensual', status: 'confirmed' }
      )
    ).toBe(true);

    expect(allRenderable()).toBe(false);
    expect(allRenderable(undefined)).toBe(false);
    expect(allRenderable(null)).toBe(false);
    expect(allRenderable({ value: 'ok', status: 'confirmed' }, undefined)).toBe(false);
    expect(allRenderable({ value: 'ok', status: 'confirmed' }, { status: 'unknown' })).toBe(false);
  });
});

describe('SPEC-P1-03: Dot-Path Fact Resolver (getFactByPath)', () => {
  it('resolves direct leaf facts and nested object paths (hours, nap.phoneE164, dayPass.price, gear.brands)', () => {
    expect(getFactByPath(business, 'hours')).toBe(business.hours);
    expect(getFactByPath(business, 'nap.phoneE164')).toBe(business.nap.phoneE164);
    expect(getFactByPath(business, 'dayPass.price')).toBe(business.dayPass.price);
    expect(getFactByPath(business, 'gear.brands')).toBe(business.gear.brands);
    expect(getFactByPath(business, 'features.ropeWall')).toBe(business.features.ropeWall);
    expect(getFactByPath(business, 'store.categories')).toBe(business.store.categories);
  });

  it('resolves array element facts via item.id matching (courses.ninos.price, promos.lunes-2x1.price)', () => {
    const expectedNinosPrice = business.courses.find((c: Course) => c.id === 'ninos')?.price;
    expect(getFactByPath(business, 'courses.ninos.price')).toBe(expectedNinosPrice);

    const expectedAdultosPrice = business.courses.find((c: Course) => c.id === 'adultos')?.price;
    expect(getFactByPath(business, 'courses.adultos.price')).toBe(expectedAdultosPrice);

    const expectedPromoPrice = business.promos.find((p: Offer) => p.id === 'lunes-2x1')?.price;
    expect(getFactByPath(business, 'promos.lunes-2x1.price')).toBe(expectedPromoPrice);
  });

  it('resolves array element facts via numeric index (courses.0.price)', () => {
    expect(getFactByPath(business, 'courses.0.price')).toBe(business.courses[0].price);
  });

  it('returns undefined for non-existent paths, empty strings, and container objects', () => {
    expect(getFactByPath(business, 'nap.nonExistent')).toBeUndefined();
    expect(getFactByPath(business, 'courses.inexistente.price')).toBeUndefined();
    expect(getFactByPath(business, 'nap')).toBeUndefined();
    expect(getFactByPath(business, 'courses')).toBeUndefined();
    expect(getFactByPath(business, 'features')).toBeUndefined();
    expect(getFactByPath(business, '')).toBeUndefined();
    expect(getFactByPath(business, '   ')).toBeUndefined();
  });

  it('adversarial security: prevents prototype pollution attacks (__proto__, constructor, prototype)', () => {
    expect(getFactByPath(business, '__proto__.polluted')).toBeUndefined();
    expect(getFactByPath(business, 'constructor.prototype')).toBeUndefined();
    expect(getFactByPath(business, '__proto__')).toBeUndefined();
    expect(getFactByPath(business, 'prototype')).toBeUndefined();
    expect(getFactByPath(business, 'constructor')).toBeUndefined();
    expect((Object.prototype as Record<string, unknown>).polluted).toBeUndefined();
  });
});

describe('SPEC-P1-04: Deterministic Missing-Facts Report (buildMissingFactsReport)', () => {
  it('builds in-memory missing-facts report adhering to schema and lexicographical ordering', () => {
    const report = buildMissingFactsReport(business);

    expect(report.generatedFrom).toBe('src/data/business.ts');

    expect(report.pendingPaths).toContain('hours');
    expect(report.pendingPaths).toContain('courses.ninos.price');
    expect(report.pendingPaths).toContain('courses.adultos.price');
    expect(report.pendingPaths).toContain('courses.vacacional.price');

    expect(report.unknownPaths).toContain('dayPass.price');
    expect(report.unknownPaths).toContain('features.ropeWallHeightM');
    expect(report.unknownPaths).toContain('gear.brands');
    expect(report.unknownPaths).toContain('gear.lastRenewal');
    expect(report.unknownPaths).toContain('gear.inspectionFrequency');

    expect(report.pendingPaths).not.toContain('nap.phoneE164');
    expect(report.unknownPaths).not.toContain('nap.phoneE164');
    expect(report.pendingPaths).not.toContain('features.autoBelay');
    expect(report.unknownPaths).not.toContain('features.autoBelay');

    expect(report.pendingPaths).toEqual([...report.pendingPaths].sort());
    expect(report.unknownPaths).toEqual([...report.unknownPaths].sort());

    const entryPaths = report.entries.map((e: MissingFactEntry) => e.path);
    expect(entryPaths).toEqual([...entryPaths].sort());

    for (const entry of report.entries) {
      expect(['pending', 'unknown']).toContain(entry.status);
      expect(typeof entry.path).toBe('string');
      expect(entry.path.length).toBeGreaterThan(0);
    }
  });

  it('matches the committed site/reports/missing-facts.json artifact byte-for-byte on disk', () => {
    const reportPath = resolve(siteRoot, 'reports/missing-facts.json');
    expect(existsSync(reportPath)).toBe(true);

    const fileContent = readFileSync(reportPath, 'utf-8');
    const parsedReport = JSON.parse(fileContent);
    const generatedReport = buildMissingFactsReport(business);

    expect(parsedReport).toEqual(generatedReport);
    expect(fileContent).toBe(`${JSON.stringify(generatedReport, null, 2)}\n`);
  });
});

describe('SPEC-P1-05: WhatsApp Deep Link Builder (buildWhatsAppLink)', () => {
  const allContexts: WaContext[] = [
    'general',
    'pase',
    'curso-ninos',
    'curso-adultos',
    'clase-prueba',
    'promo',
    'danza-aerea',
    'muro-movil',
    'store',
  ];

  it('constructs compliant deep links for all 9 WaContext variants using the official WhatsApp number', () => {
    const expectedMessages: Record<WaContext, string> = {
      general: 'Hola La Colonia, quiero información sobre el gimnasio de escalada en Quito.',
      pase: 'Hola La Colonia, quiero reservar un pase diario para escalar.',
      'curso-ninos': 'Hola La Colonia, quiero información sobre el Curso Niños y Jóvenes de escalada.',
      'curso-adultos': 'Hola La Colonia, quiero información sobre el Curso Adultos de escalada.',
      'clase-prueba': 'Hola La Colonia, quiero agendar una clase de prueba de escalada.',
      promo: 'Hola La Colonia, quiero consultar las promociones disponibles.',
      'danza-aerea': 'Hola La Colonia, quiero información sobre las clases de danza aérea.',
      'muro-movil': 'Hola La Colonia, quiero cotizar el muro móvil para un evento.',
      store: 'Hola La Colonia, quiero consultar stock y talla en la tienda de escalada del gimnasio.',
    };

    for (const ctx of allContexts) {
      const link = buildWhatsAppLink(ctx);
      expect(link).toMatch(/^https:\/\/wa\.me\/593999201024\?text=.+/);

      const url = new URL(link);
      expect(url.origin).toBe('https://wa.me');
      expect(url.pathname).toBe('/593999201024');

      const textParam = url.searchParams.get('text');
      expect(textParam).toBe(expectedMessages[ctx]);
    }
  });

  it('generates store WhatsApp link with updated copy and zero "Outdoor Store" occurrences', () => {
    const storeLink = buildWhatsAppLink('store');
    expect(storeLink).toContain(
      encodeURIComponent('Hola La Colonia, quiero consultar stock y talla en la tienda de escalada del gimnasio.')
    );
    expect(storeLink.toLowerCase()).not.toContain('outdoor+store');
    expect(storeLink.toLowerCase()).not.toContain('outdoor%20store');
    expect(storeLink.toLowerCase()).not.toContain('outdoor store');
  });

  it('safely encodes optional detail parameters with URL special characters', () => {
    const detail = '8 clases / horario tarde & sábado';
    const link = buildWhatsAppLink('curso-ninos', detail);

    expect(link).toMatch(/^https:\/\/wa\.me\/593999201024\?text=.+/);
    expect(link).toContain('%26');
    expect(link).toContain('%2F');

    const url = new URL(link);
    const textParam = url.searchParams.get('text');
    expect(textParam).toBe(
      'Hola La Colonia, quiero información sobre el Curso Niños y Jóvenes de escalada. Detalle: 8 clases / horario tarde & sábado'
    );
  });

  it('ignores whitespace-only detail arguments without corrupting message syntax', () => {
    const baseLink = buildWhatsAppLink('general');
    const emptyDetailLink = buildWhatsAppLink('general', '');
    const spaceDetailLink = buildWhatsAppLink('general', '   ');

    expect(emptyDetailLink).toBe(baseLink);
    expect(spaceDetailLink).toBe(baseLink);
  });

  it('contains zero banned vocabulary across all context messages', () => {
    const bannedTokens = [
      'magnesia',
      'soga',
      'parchar',
      'finde',
      'brutal',
      'somos la bomba',
      'cero riesgos',
      '100% seguro',
      'premium',
      'tenés',
      'querés',
      'sumate',
      'reservá',
    ];

    for (const ctx of allContexts) {
      const link = buildWhatsAppLink(ctx, 'consulta general').toLowerCase();
      for (const token of bannedTokens) {
        expect(link).not.toContain(token.toLowerCase());
      }
    }
  });
});

describe('SPEC-P1-06: Astro Content Collection Zod Schemas (content.config.ts)', () => {
  const validFrontmatter = {
    route: '/' as const,
    title: 'La Colonia - Centro Integral de Escalada Quito',
    description:
      'Gimnasio de escalada deportiva en Quito con muro de cuerda, auto-belays y boulder. Clases para niños y adultos frente a Plaza de las Américas.',
    h1: 'Escalada deportiva en Quito',
    ogImage: '/images/og-home.jpg',
    factBlock: 'Ubicación: Av. República N35-231. Horarios: Lunes a jueves 08:00-22:00.',
  };

  it('exports ROUTE_ENUM with 8 routes including /tienda-escalada-quito and excluding /outdoor-store', () => {
    expect(ROUTE_ENUM).toHaveLength(8);
    expect(ROUTE_ENUM).toContain('/tienda-escalada-quito');
    expect(ROUTE_ENUM).not.toContain('/outdoor-store');
  });

  it('validates page frontmatter conforming to SEO and route constraints across all routes', () => {
    const routes = [
      '/',
      '/cursos',
      '/espacios',
      '/planes',
      '/danza-aerea',
      '/muro-movil',
      '/tienda-escalada-quito',
      '/contacto',
    ] as const;

    for (const route of routes) {
      const parseResult = pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        route,
      });
      expect(parseResult.success).toBe(true);
    }
  });

  it('rejects invalid page frontmatter boundary violations (length, unlisted routes)', () => {
    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        route: '/outdoor-store' as any,
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        route: '/waiver' as any,
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        route: '/en' as any,
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        title: 'Corto',
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        title: 'a'.repeat(61),
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        description: 'a'.repeat(119),
      }).success
    ).toBe(false);

    expect(
      pageFrontmatterSchema.safeParse({
        ...validFrontmatter,
        description: 'a'.repeat(161),
      }).success
    ).toBe(false);

    const { ogImage, ...withoutOgImage } = validFrontmatter;
    expect(pageFrontmatterSchema.safeParse(withoutOgImage).success).toBe(false);
  });

  it('validates FAQ items and rejects invalid identifiers and shallow content', () => {
    const validItem = {
      id: 'edad-minima-ninos',
      q: '¿Desde qué edad pueden empezar los niños?',
      a: 'Aceptamos niños y jóvenes a partir de los 5 años en nuestros cursos formativos.',
      requires: ['courses.ninos.price'],
    };
    expect(faqItemSchema.safeParse(validItem).success).toBe(true);

    expect(
      faqItemSchema.safeParse({
        ...validItem,
        id: 'Pregunta-1',
      }).success
    ).toBe(false);

    expect(
      faqItemSchema.safeParse({
        ...validItem,
        id: 'pregunta 1',
      }).success
    ).toBe(false);

    expect(
      faqItemSchema.safeParse({
        ...validItem,
        id: 'pregunta_1',
      }).success
    ).toBe(false);

    expect(
      faqItemSchema.safeParse({
        ...validItem,
        q: 'Hola',
      }).success
    ).toBe(false);

    expect(
      faqItemSchema.safeParse({
        ...validItem,
        a: 'Respuesta muy corta',
      }).success
    ).toBe(false);
  });

  it('validates FAQ collection payload and rejects empty collections and invalid routes', () => {
    const validFaq = {
      route: '/cursos' as const,
      headingId: 'faq-title',
      items: [
        {
          id: 'edad-minima-ninos',
          q: '¿Desde qué edad pueden empezar los niños?',
          a: 'Aceptamos niños y jóvenes a partir de los 5 años en nuestros cursos formativos.',
        },
      ],
    };
    expect(faqCollectionSchema.safeParse(validFaq).success).toBe(true);

    const defaultHeadingParsed = faqCollectionSchema.safeParse({
      route: '/cursos' as const,
      items: validFaq.items,
    });
    expect(defaultHeadingParsed.success).toBe(true);
    if (defaultHeadingParsed.success) {
      expect(defaultHeadingParsed.data.headingId).toBe('faq-title');
    }

    expect(
      faqCollectionSchema.safeParse({
        ...validFaq,
        items: [],
      }).success
    ).toBe(false);

    expect(
      faqCollectionSchema.safeParse({
        ...validFaq,
        route: '/invalid-faq-route' as any,
      }).success
    ).toBe(false);
  });

  it('exports pages and faq collections in the collections registry', () => {
    expect(collections).toHaveProperty('pages');
    expect(collections).toHaveProperty('faq');
  });
});

const loadNavigationModule = async () => {
  try {
    return await import('../src/data/navigation');
  } catch {
    return null;
  }
};

const loadPhotoSlotsModule = async () => {
  try {
    return await import('../src/data/photo-slots');
  } catch {
    return null;
  }
};

describe('SPEC-P1-07: Navigation Data Contracts (navigation.ts)', () => {
  it('exports HEADER_NAV with 3 top-level items conforming to disclosure group structure', async () => {
    const navModule = await loadNavigationModule();
    expect(navModule).not.toBeNull();
    const { HEADER_NAV } = navModule!;
    expect(HEADER_NAV).toBeDefined();
    expect(Array.isArray(HEADER_NAV)).toBe(true);
    expect(HEADER_NAV).toHaveLength(3);

    const [escalarGroup, danzaLink, muroLink] = HEADER_NAV;
    expect(escalarGroup.id).toBe('escalar');
    expect(escalarGroup.label).toBe('Escalar');
    expect(Array.isArray(escalarGroup.children)).toBe(true);
    expect(escalarGroup.children.map((c: any) => c.href)).toEqual([
      '/cursos',
      '/planes',
      '/espacios',
      '/tienda-escalada-quito',
    ]);

    expect(danzaLink.href).toBe('/danza-aerea');
    expect(muroLink.href).toBe('/muro-movil');
  });

  it('ensures HEADER_NAV contains zero links to home "/" or labeled "Inicio"', async () => {
    const navModule = await loadNavigationModule();
    expect(navModule).not.toBeNull();
    const { HEADER_NAV } = navModule!;

    const flatHrefs = HEADER_NAV.flatMap((item: any) =>
      item.children ? item.children.map((c: any) => c.href) : [item.href]
    );
    const flatLabels = HEADER_NAV.flatMap((item: any) =>
      item.children ? item.children.map((c: any) => c.label) : [item.label]
    );

    expect(flatHrefs).not.toContain('/');
    for (const label of flatLabels) {
      expect(label.toLowerCase()).not.toContain('inicio');
    }
  });

  it('exports HEADER_CTA pointing to /contacto', async () => {
    const navModule = await loadNavigationModule();
    expect(navModule).not.toBeNull();
    const { HEADER_CTA } = navModule!;
    expect(HEADER_CTA).toEqual({ href: '/contacto', label: 'Contacto' });
  });

  it('exports FOOTER_SITEMAP containing all 8 canonical routes including home', async () => {
    const navModule = await loadNavigationModule();
    expect(navModule).not.toBeNull();
    const { FOOTER_SITEMAP } = navModule!;
    expect(Array.isArray(FOOTER_SITEMAP)).toBe(true);
    expect(FOOTER_SITEMAP).toHaveLength(8);

    const sitemapHrefs = FOOTER_SITEMAP.map((item: any) => item.href);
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
      expect(sitemapHrefs).toContain(route);
    }
    expect(sitemapHrefs).not.toContain('/outdoor-store');
  });
});

describe('SPEC-P1-08: Photo Slots Data Contract (photo-slots.ts)', () => {
  it('exports PHOTO_SLOTS with all 11 defined slot identifiers', async () => {
    const photoModule = await loadPhotoSlotsModule();
    expect(photoModule).not.toBeNull();
    const { PHOTO_SLOTS } = photoModule!;
    expect(Array.isArray(PHOTO_SLOTS)).toBe(true);
    expect(PHOTO_SLOTS).toHaveLength(11);

    const expectedSlotIds = [
      'home-hero',
      'danza-hero',
      'espacios-boulder',
      'espacios-entrenamiento',
      'espacios-comunidad',
      'muro-movil-hero',
      'tienda-hero',
      'cursos-hero',
      'planes-hero',
      'contacto-fachada',
      'tienda-categorias',
    ];

    const slotIds = PHOTO_SLOTS.map((slot: any) => slot.id);
    for (const id of expectedSlotIds) {
      expect(slotIds).toContain(id);
    }
  });

  it('exports helper getPhotoSlot returning matching slot or undefined', async () => {
    const photoModule = await loadPhotoSlotsModule();
    expect(photoModule).not.toBeNull();
    const { getPhotoSlot } = photoModule!;
    expect(typeof getPhotoSlot).toBe('function');

    const homeHero = getPhotoSlot('home-hero');
    expect(homeHero).toBeDefined();
    expect(homeHero.id).toBe('home-hero');
    expect(homeHero.route).toBe('/');
    expect(homeHero.frame).toBe('rock-hero');

    const nonExistent = getPhotoSlot('non-existent-slot');
    expect(nonExistent).toBeUndefined();
  });

  it('exports helper getPhotoSlotsForRoute returning all slots for a given route', async () => {
    const photoModule = await loadPhotoSlotsModule();
    expect(photoModule).not.toBeNull();
    const { getPhotoSlotsForRoute } = photoModule!;
    expect(typeof getPhotoSlotsForRoute).toBe('function');

    const espaciosSlots = getPhotoSlotsForRoute('/espacios');
    expect(Array.isArray(espaciosSlots)).toBe(true);
    expect(espaciosSlots).toHaveLength(3);
    const espaciosIds = espaciosSlots.map((s: any) => s.id);
    expect(espaciosIds).toContain('espacios-boulder');
    expect(espaciosIds).toContain('espacios-entrenamiento');
    expect(espaciosIds).toContain('espacios-comunidad');
  });
});

describe('SPEC-P1-09: Internal Linking Matrix Contracts (links.ts)', () => {
  it('contains key /tienda-escalada-quito and excludes key /outdoor-store', () => {
    expect(INTERNAL_LINKS).toHaveProperty('/tienda-escalada-quito');
    expect(INTERNAL_LINKS).not.toHaveProperty('/outdoor-store');
  });

  it('replaces all target references to /outdoor-store with /tienda-escalada-quito', () => {
    for (const [route, links] of Object.entries(INTERNAL_LINKS)) {
      for (const link of links) {
        expect(link.to).not.toBe('/outdoor-store');
      }
    }
  });

  it('verifies /espacios links to /tienda-escalada-quito with exact SEO anchor', () => {
    const espaciosLinks = INTERNAL_LINKS['/espacios'];
    expect(espaciosLinks).toBeDefined();

    const storeLink = espaciosLinks.find((l) => l.to === ('/tienda-escalada-quito' as any));
    expect(storeLink).toBeDefined();
    expect(storeLink!.anchor).toBe('tienda de escalada en Quito: pies de gato, magnesio y arneses');
  });

  it('rejects "Outdoor Store" across all anchors and context strings', () => {
    for (const [route, links] of Object.entries(INTERNAL_LINKS)) {
      for (const link of links) {
        expect(link.anchor.toLowerCase()).not.toContain('outdoor store');
        expect(link.context.toLowerCase()).not.toContain('outdoor store');
      }
    }
  });
});
