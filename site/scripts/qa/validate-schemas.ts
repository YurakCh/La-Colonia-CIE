import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export interface SchemaValidationResult {
  route: string;
  schemas: Array<Record<string, unknown>>;
  validJson: boolean;
  errors: string[];
}

const CANONICAL_ROUTES: Array<{ route: string; distFile: string }> = [
  { route: '/', distFile: 'index.html' },
  { route: '/cursos', distFile: 'cursos/index.html' },
  { route: '/espacios', distFile: 'espacios/index.html' },
  { route: '/planes', distFile: 'planes/index.html' },
  { route: '/danza-aerea', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', distFile: 'muro-movil/index.html' },
  { route: '/tienda-escalada-quito', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', distFile: 'contacto/index.html' },
];

export function validateDistSchemas(distDir: string): SchemaValidationResult[] {
  const results: SchemaValidationResult[] = [];

  for (const { route, distFile } of CANONICAL_ROUTES) {
    const filePath = resolve(distDir, distFile);
    const errors: string[] = [];
    const schemas: Array<Record<string, unknown>> = [];
    let validJson = true;

    if (!existsSync(filePath)) {
      results.push({
        route,
        schemas: [],
        validJson: false,
        errors: [`File does not exist: ${distFile}`],
      });
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');
    const scriptMatches = [
      ...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi),
    ];

    if (scriptMatches.length === 0) {
      errors.push(`No JSON-LD scripts found in ${distFile}`);
    }

    for (const match of scriptMatches) {
      try {
        const parsed: unknown = JSON.parse(match[1].trim());
        if (Array.isArray(parsed)) {
          schemas.push(...(parsed as Array<Record<string, unknown>>));
        } else if (parsed && typeof parsed === 'object') {
          schemas.push(parsed as Record<string, unknown>);
        }
      } catch (e) {
        validJson = false;
        errors.push(`JSON syntax error in ${distFile}: ${(e as Error).message}`);
      }
    }

    for (const schema of schemas) {
      if (schema.openingHoursSpecification !== undefined) {
        errors.push(`openingHoursSpecification emitted in unconfirmed status on ${route}`);
      }
      if (schema.aggregateRating !== undefined) {
        errors.push(`aggregateRating emitted on ${route}`);
      }
    }

    results.push({
      route,
      schemas,
      validJson,
      errors,
    });
  }

  return results;
}
