#!/usr/bin/env node
/**
 * QA Gate: JSON-LD Syntax, Schema Completeness & Fact Traceability
 * Enforces AC-05, AC-06, AC-09, AC-15, AC-V2-04, AC-V2-05
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const siteDir = resolve(import.meta.dirname, '../..');
const distDir = resolve(siteDir, 'dist');

const CANONICAL_PAGES = [
  { route: '/', distFile: 'index.html' },
  { route: '/cursos', distFile: 'cursos/index.html' },
  { route: '/espacios', distFile: 'espacios/index.html' },
  { route: '/planes', distFile: 'planes/index.html' },
  { route: '/danza-aerea', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', distFile: 'muro-movil/index.html' },
  { route: '/tienda-escalada-quito', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', distFile: 'contacto/index.html' },
];

export function runJsonLdValidation() {
  console.log('[QA Gate: JSON-LD] Validating structured data across dist/ ...');
  const errors = [];

  for (const { route, distFile } of CANONICAL_PAGES) {
    const filePath = resolve(distDir, distFile);
    if (!existsSync(filePath)) {
      errors.push(`Missing HTML file: ${distFile}`);
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');
    const scriptMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];

    if (scriptMatches.length === 0) {
      errors.push(`Zero JSON-LD scripts found on route ${route}`);
      continue;
    }

    const schemas = [];
    for (const match of scriptMatches) {
      try {
        const parsed = JSON.parse(match[1].trim());
        if (Array.isArray(parsed)) {
          schemas.push(...parsed);
        } else if (parsed && typeof parsed === 'object') {
          schemas.push(parsed);
        }
      } catch (err) {
        errors.push(`JSON syntax error on ${route}: ${err.message}`);
      }
    }

    const types = schemas.flatMap((s) => {
      const t = s['@type'];
      return Array.isArray(t) ? t : [t];
    });

    // 1. Context validation
    for (const s of schemas) {
      if (s['@context'] !== 'https://schema.org') {
        errors.push(`Invalid @context on ${route}: ${s['@context']}`);
      }
      if (s.openingHoursSpecification !== undefined) {
        errors.push(`openingHoursSpecification leaked on ${route} during pending status (AC-06)`);
      }
      if (s.aggregateRating !== undefined) {
        errors.push(`aggregateRating leaked on ${route} without confirmed ratings (OD-05)`);
      }
    }

    // 2. Breadcrumbs
    if (route !== '/') {
      if (!types.includes('BreadcrumbList')) {
        errors.push(`Missing BreadcrumbList on ${route} (AC-V2-05)`);
      }
    }

    // 3. Store department on /tienda-escalada-quito
    if (route === '/tienda-escalada-quito') {
      const rawHtml = JSON.stringify(schemas);
      if (rawHtml.includes('"@type":"Product"') || rawHtml.includes('"@type":"Offer"')) {
        errors.push(`Commercial perimeter violation: Product or Offer schema found on /tienda-escalada-quito (AC-V2-04)`);
      }

      const gymSchema = schemas.find((s) => s['@type'] === 'ExerciseGym');
      if (!gymSchema) {
        errors.push(`Missing ExerciseGym schema on /tienda-escalada-quito`);
      } else if (!gymSchema.department || gymSchema.department['@type'] !== 'SportingGoodsStore') {
        errors.push(`Missing SportingGoodsStore department on /tienda-escalada-quito (AC-V2-04)`);
      }
    }

    // 4. FAQ synchronization
    const faqSchema = schemas.find((s) => s['@type'] === 'FAQPage');
    if (faqSchema && Array.isArray(faqSchema.mainEntity)) {
      const schemaQuestions = faqSchema.mainEntity.map((q) => q.name);
      const renderedMatches = [...html.matchAll(/<summary\b[^>]*class=["'][^"']*faq-question[^"']*["'][^>]*>([\s\S]*?)<\/summary>/gi)];
      const renderedQuestions = renderedMatches.map((m) => m[1].trim());

      if (schemaQuestions.length !== renderedQuestions.length) {
        errors.push(`FAQ count mismatch on ${route}: schema=${schemaQuestions.length}, rendered=${renderedQuestions.length} (AC-15)`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`[QA Gate: JSON-LD] FAILED with ${errors.length} errors:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    return false;
  }

  console.log('[QA Gate: JSON-LD] PASSED. All schemas valid, synchronized, and compliant.');
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('jsonld-validator.mjs')) {
  const ok = runJsonLdValidation();
  process.exit(ok ? 0 : 1);
}
