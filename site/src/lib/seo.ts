import type { Business, DayCode, Fact } from '../data/types';
import { getFactByPath, isRenderable, isSchemaEligible } from './facts';

export interface PageMeta {
  route: string;
  title: string;
  description: string;
  ogImage: string;
  noindex?: false;
}

export interface FaqItem {
  id?: string;
  q: string;
  a: string;
  requires?: string[];
}

export type JsonLd = Record<string, unknown> & {
  '@context': 'https://schema.org';
  '@type': string | string[];
};

const DAY_NAME_MAP: Record<DayCode, string> = {
  Mo: 'Monday',
  Tu: 'Tuesday',
  We: 'Wednesday',
  Th: 'Thursday',
  Fr: 'Friday',
  Sa: 'Saturday',
  Su: 'Sunday',
};

const ROUTE_LABELS: Record<string, string> = {
  '/cursos': 'Cursos',
  '/espacios': 'Espacios',
  '/planes': 'Planes',
  '/danza-aerea': 'Danza Aérea',
  '/muro-movil': 'Muro Móvil',
  '/outdoor-store': 'Outdoor Store',
  '/tienda-escalada-quito': 'Tienda de escalada en Quito',
  '/contacto': 'Contacto',
};

function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.replace(/\/+$/, '');
}

export function resolveFaq(items: FaqItem[], b: Business): FaqItem[] {
  return items.filter((item) => {
    if (!item.requires || item.requires.length === 0) {
      return true;
    }
    return item.requires.every((dotPath) => isRenderable(getFactByPath(b, dotPath)));
  });
}

export function localBusinessSchema(b: Business, siteUrl: string): JsonLd {
  const baseUrl = normalizeSiteUrl(siteUrl);

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': ['SportsActivityLocation', 'Organization'],
    '@id': `${baseUrl}/#organization`,
    url: `${baseUrl}/`,
  };

  if (isSchemaEligible(b.nap.legalName)) {
    schema.name = b.nap.legalName.value;
  }

  if (isSchemaEligible(b.nap.shortName)) {
    schema.alternateName = b.nap.shortName.value;
  }

  if (isSchemaEligible(b.nap.phoneE164)) {
    schema.telephone = b.nap.phoneE164.value;
  }

  if (
    isSchemaEligible(b.nap.streetAddress) ||
    isSchemaEligible(b.nap.locality) ||
    isSchemaEligible(b.nap.country)
  ) {
    const address: Record<string, string> = {
      '@type': 'PostalAddress',
    };

    if (isSchemaEligible(b.nap.streetAddress)) {
      address.streetAddress = isSchemaEligible(b.nap.landmark)
        ? `${b.nap.streetAddress.value}, ${b.nap.landmark.value}`
        : b.nap.streetAddress.value;
    }

    if (isSchemaEligible(b.nap.locality)) {
      address.addressLocality = b.nap.locality.value;
    }

    if (isSchemaEligible(b.nap.country)) {
      address.addressCountry = b.nap.country.value;
    }

    schema.address = address;
  }

  if (isSchemaEligible(b.nap.sameAs)) {
    schema.sameAs = b.nap.sameAs.value;
  }

  if (isSchemaEligible(b.nap.geo)) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: b.nap.geo.value.lat,
      longitude: b.nap.geo.value.lng,
    };
  }

  if (isSchemaEligible(b.hours)) {
    schema.openingHoursSpecification = b.hours.value.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.days.map((day) => DAY_NAME_MAP[day]),
      opens: slot.opens,
      closes: slot.closes,
    }));
  }

  const featureEntries: Array<{
    fact: Fact<boolean>;
    label: string;
  }> = [
    { fact: b.features.ropeWall, label: 'Muro de cuerda' },
    { fact: b.features.boulder, label: 'Zona de boulder' },
    { fact: b.features.autoBelay, label: 'Autoaseguro' },
    { fact: b.features.trainingZone, label: 'Zona de entrenamiento' },
    { fact: b.features.slackline, label: 'Slackline' },
    { fact: b.features.restaurant, label: 'Restaurante y cafetería' },
    { fact: b.features.outdoorWall, label: 'Muro al aire libre' },
  ];

  const amenities: Array<{ '@type': 'LocationFeatureSpecification'; name: string; value: true }> =
    [];

  for (const entry of featureEntries) {
    if (isSchemaEligible(entry.fact) && entry.fact.value === true) {
      amenities.push({
        '@type': 'LocationFeatureSpecification',
        name: entry.label,
        value: true,
      });
    }
  }

  if (amenities.length > 0) {
    schema.amenityFeature = amenities;
  }

  return schema;
}

export function websiteSchema(b: Business, siteUrl: string): JsonLd {
  const baseUrl = normalizeSiteUrl(siteUrl);

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: `${baseUrl}/`,
    inLanguage: 'es-EC',
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
  };

  if (isSchemaEligible(b.nap.legalName)) {
    schema.name = b.nap.legalName.value;
  }

  return schema;
}

export function faqSchema(items: FaqItem[]): JsonLd | null {
  if (items.length === 0) {
    return null;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function breadcrumbSchema(route: string, siteUrl: string): JsonLd {
  const baseUrl = normalizeSiteUrl(siteUrl);

  const itemListElement: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: `${baseUrl}/`,
    },
  ];

  if (route !== '/') {
    const label = ROUTE_LABELS[route] ?? route.replace(/^\//, '');
    itemListElement.push({
      '@type': 'ListItem',
      position: 2,
      name: label,
      item: `${baseUrl}${route}`,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  };
}

export function courseSchemas(b: Business, siteUrl: string): JsonLd[] {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const providerName = isSchemaEligible(b.nap.legalName)
    ? b.nap.legalName.value
    : 'La Colonia Centro Integral de Escalada';

  return b.courses.map((course) => {
    const schema: JsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.name,
      provider: {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: providerName,
      },
    };

    if (isSchemaEligible(course.price)) {
      schema.offers = {
        '@type': 'Offer',
        price: course.price.value.amount,
        priceCurrency: course.price.value.currency,
      };
    }

    return schema;
  });
}

export function offerCatalogSchema(b: Business): JsonLd | null {
  const candidates = [
    { name: 'Pase diario', price: b.dayPass.price },
    { name: b.firstVisit.name, price: b.firstVisit.price },
    ...b.promos.map((promo) => ({ name: promo.name, price: promo.price })),
    ...b.annualPlans.map((plan) => ({ name: plan.name, price: plan.price })),
  ];

  const eligibleItems: Array<Record<string, unknown>> = [];

  for (const candidate of candidates) {
    if (isSchemaEligible(candidate.price)) {
      eligibleItems.push({
        '@type': 'Offer',
        name: candidate.name,
        price: candidate.price.value.amount,
        priceCurrency: candidate.price.value.currency,
      });
    }
  }

  if (eligibleItems.length === 0) {
    return null;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Pases y Planes — La Colonia CIE',
    itemListElement: eligibleItems,
  };
}

export function serviceSchema(
  kind: 'danza-aerea' | 'muro-movil',
  b: Business,
  siteUrl = 'https://lacolonia.yurakchalen.com'
): JsonLd | null {
  const baseUrl = normalizeSiteUrl(siteUrl);

  if (kind === 'danza-aerea') {
    const schema: JsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Clases de Danza Aérea — La Colonia CIE',
      serviceType: 'Danza Aérea en telas y lira',
      areaServed: 'Quito, Ecuador',
      provider: {
        '@id': `${baseUrl}/#organization`,
      },
    };

    if (isSchemaEligible(b.aerial.price)) {
      schema.offers = {
        '@type': 'Offer',
        price: b.aerial.price.value.amount,
        priceCurrency: b.aerial.price.value.currency,
      };
    }

    return schema;
  }

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Alquiler de Muro Móvil para Eventos — La Colonia CIE',
    serviceType: 'Muro Móvil de Escalada para Eventos',
    areaServed: 'Quito, Ecuador',
    provider: {
      '@id': `${baseUrl}/#organization`,
    },
  };

  if (isSchemaEligible(b.mobileWall.priceFrom)) {
    schema.offers = {
      '@type': 'Offer',
      price: b.mobileWall.priceFrom.value.amount,
      priceCurrency: b.mobileWall.priceFrom.value.currency,
    };
  }

  return schema;
}

export function storeSchema(
  b: Business,
  siteUrl = 'https://lacolonia.yurakchalen.com'
): JsonLd {
  const baseUrl = normalizeSiteUrl(siteUrl);

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'La Colonia Outdoor Store',
    url: `${baseUrl}/outdoor-store`,
    parentOrganization: {
      '@id': `${baseUrl}/#organization`,
    },
  };

  if (isSchemaEligible(b.store.categories)) {
    schema.keywords = b.store.categories.value.join(', ');
  }

  return schema;
}

export function gymWithStoreSchema(
  b: Business,
  siteUrl = 'https://lacolonia.yurakchalen.com'
): JsonLd {
  const baseUrl = normalizeSiteUrl(siteUrl);

  const address: Record<string, string> = {
    '@type': 'PostalAddress',
  };

  if (isSchemaEligible(b.nap.streetAddress)) {
    address.streetAddress = isSchemaEligible(b.nap.landmark)
      ? `${b.nap.streetAddress.value}, ${b.nap.landmark.value}`
      : b.nap.streetAddress.value;
  }
  if (isSchemaEligible(b.nap.locality)) {
    address.addressLocality = b.nap.locality.value;
  }
  if (isSchemaEligible(b.nap.country)) {
    address.addressCountry = b.nap.country.value;
  }

  const department: Record<string, unknown> = {
    '@type': 'SportingGoodsStore',
    url: `${baseUrl}/tienda-escalada-quito`,
    telephone: isSchemaEligible(b.nap.phoneE164) ? b.nap.phoneE164.value : '+593999201024',
    address,
    keywords: isSchemaEligible(b.store.categories)
      ? b.store.categories.value.join(', ')
      : 'pies de gato, magnesio, arneses, cuerdas y mosquetones',
  };

  const schema: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ExerciseGym',
    name: isSchemaEligible(b.nap.legalName)
      ? b.nap.legalName.value
      : 'La Colonia Centro Integral de Escalada',
    url: `${baseUrl}/`,
    telephone: isSchemaEligible(b.nap.phoneE164) ? b.nap.phoneE164.value : '+593999201024',
    address,
    department,
  };

  return schema;
}
