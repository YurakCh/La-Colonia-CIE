import type { APIRoute } from 'astro';
import { ROUTE_ENUM } from '../content.config';
import { business } from '../data/business';
import type { Business } from '../data/types';
import { isSchemaEligible } from '../lib/facts';

export function buildLlmsTxt(
  b: Business,
  siteUrl = 'https://lacolonia.yurakchalen.com'
): string {
  const baseUrl = siteUrl.replace(/\/+$/, '');
  const lines: string[] = [];

  const title = isSchemaEligible(b.nap.legalName)
    ? b.nap.legalName.value
    : 'La Colonia Centro Integral de Escalada';
  lines.push(`# ${title}`);
  lines.push('');

  if (isSchemaEligible(b.nap.shortName)) {
    lines.push(`> ${b.nap.shortName.value} — Gimnasio y centro integral de escalada en Quito, Ecuador.`);
    lines.push('');
  }

  lines.push('## Datos Verificados (NAP)');
  if (isSchemaEligible(b.nap.legalName)) {
    lines.push(`- Nombre oficial: ${b.nap.legalName.value}`);
  }
  if (isSchemaEligible(b.nap.streetAddress)) {
    const landmarkSuffix = isSchemaEligible(b.nap.landmark) ? `, ${b.nap.landmark.value}` : '';
    lines.push(`- Dirección: ${b.nap.streetAddress.value}${landmarkSuffix}`);
  }
  if (isSchemaEligible(b.nap.locality) && isSchemaEligible(b.nap.country)) {
    lines.push(`- Ciudad y país: ${b.nap.locality.value}, ${b.nap.country.value}`);
  }
  if (isSchemaEligible(b.nap.phoneE164)) {
    lines.push(`- Teléfono / WhatsApp: ${b.nap.phoneE164.value}`);
  }
  if (isSchemaEligible(b.nap.instagram)) {
    lines.push(`- Instagram: ${b.nap.instagram.value}`);
  }
  if (isSchemaEligible(b.hours)) {
    const formattedSlots = b.hours.value
      .map((slot) => `${slot.days.join(',')}: ${slot.opens}-${slot.closes}`)
      .join(' | ');
    lines.push(`- Horarios confirmados: ${formattedSlots}`);
  }
  lines.push('');

  lines.push('## Instalaciones Confirmadas');
  if (isSchemaEligible(b.features.ropeWall) && b.features.ropeWall.value) {
    lines.push('- Muro de cuerda');
  }
  if (isSchemaEligible(b.features.autoBelay) && b.features.autoBelay.value) {
    lines.push('- Autoaseguro');
  }
  if (isSchemaEligible(b.features.boulder) && b.features.boulder.value) {
    lines.push('- Zona de boulder');
  }
  if (isSchemaEligible(b.features.trainingZone) && b.features.trainingZone.value) {
    lines.push('- Zona de entrenamiento');
  }
  lines.push('');

  lines.push('## Programas y Servicios Confirmados');
  for (const course of b.courses) {
    const details: string[] = [];
    if (isSchemaEligible(course.ageRange)) {
      const ageText = course.ageRange.value.max
        ? `${course.ageRange.value.min} a ${course.ageRange.value.max} años`
        : `desde ${course.ageRange.value.min} años`;
      details.push(`Edades: ${ageText}`);
    }
    if (isSchemaEligible(course.classesPerMonth)) {
      details.push(
        `${course.classesPerMonth.value.min} a ${course.classesPerMonth.value.max} clases por mes`
      );
    }
    if (isSchemaEligible(course.price)) {
      details.push(
        `Precio: ${course.price.value.amount} ${course.price.value.currency}`
      );
    }
    if (isSchemaEligible(course.outdoorRule)) {
      details.push(course.outdoorRule.value);
    }
    const suffix = details.length > 0 ? ` (${details.join('; ')})` : '';
    lines.push(`- ${course.name}${suffix}`);
  }

  if (isSchemaEligible(b.aerial.disciplines)) {
    lines.push(`- Danza Aérea: ${b.aerial.disciplines.value.join(' y ')}`);
  }

  if (isSchemaEligible(b.store.categories)) {
    lines.push(
      `- Tienda de escalada (física, dentro del gimnasio; sin tienda online): ${b.store.categories.value.join(', ')} — ${baseUrl}/tienda-escalada-quito`
    );
  }
  lines.push('');

  lines.push('## Páginas Oficiales');
  for (const route of ROUTE_ENUM) {
    const fullUrl = `${baseUrl}${route === '/' ? '/' : route}`;
    lines.push(`- ${fullUrl}`);
  }
  lines.push('');

  return lines.join('\n');
}

export const GET: APIRoute = ({ site }) => {
  const resolvedSite = site ? site.toString() : 'https://lacolonia.yurakchalen.com';
  return new Response(buildLlmsTxt(business, resolvedSite), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
