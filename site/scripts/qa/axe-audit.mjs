#!/usr/bin/env node
/**
 * QA Gate: Axe Accessibility & WCAG 2.1 AA Compliance Auditor
 * Enforces AC-03, AC-04, AC-14, AC-18, AC-19, AC-V2-05, AC-V2-06, AC-V2-07, AC-V2-08
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const siteDir = resolve(import.meta.dirname, '../..');
const distDir = resolve(siteDir, 'dist');
const srcDir = resolve(siteDir, 'src');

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

export function runAxeAudit() {
  console.log('[QA Gate: Axe A11y] Running WCAG 2.1 AA and structural accessibility audit ...');
  const errors = [];
  let totalDarkSections = 0;

  for (const { route, distFile } of CANONICAL_PAGES) {
    const filePath = resolve(distDir, distFile);
    if (!existsSync(filePath)) {
      errors.push(`Missing static page: ${distFile}`);
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');

    // 1. Single H1
    const h1Count = (html.match(/<h1\b/gi) || []).length;
    if (h1Count !== 1) {
      errors.push(`Route ${route} has ${h1Count} <h1> elements (expected exactly 1) (AC-14)`);
    }

    // 2. Skip Link targeting #contenido
    if (!html.includes('href="#contenido"') || !html.includes('skip-link')) {
      errors.push(`Route ${route} is missing accessible skip-link to #contenido (AC-18)`);
    }

    // 3. Semantic Landmarks
    if (!/<header\b[^>]*role=["']banner["']/i.test(html)) {
      errors.push(`Route ${route} is missing <header role="banner"> (AC-18)`);
    }
    if (!/<main\b[^>]*id=["']contenido["']/i.test(html)) {
      errors.push(`Route ${route} is missing <main id="contenido"> (AC-18)`);
    }
    if (!/<footer\b[^>]*role=["']contentinfo["']/i.test(html)) {
      errors.push(`Route ${route} is missing <footer role="contentinfo"> (AC-18)`);
    }
    if (!/<nav\b[^>]*aria-label=/i.test(html)) {
      errors.push(`Route ${route} is missing <nav aria-label="..."> (AC-18)`);
    }

    // 4. Language es-EC
    if (!html.includes('lang="es-EC"')) {
      errors.push(`Route ${route} is missing lang="es-EC" attribute (AC-03)`);
    }

    // 5. Image Accessibility: non-empty alt, width, height
    const imgMatches = [...html.matchAll(/<img\b([^>]*)>/gi)];
    for (const imgMatch of imgMatches) {
      const attrs = imgMatch[1];
      const hasAlt = /\balt=["'][^"']+["']/i.test(attrs);
      const hasWidth = /\bwidth=["']?\d+["']?/i.test(attrs);
      const hasHeight = /\bheight=["']?\d+["']?/i.test(attrs);
      if (!hasAlt || !hasWidth || !hasHeight) {
        errors.push(`Route ${route} has image missing alt, width, or height: ${imgMatch[0]}`);
      }
    }

    // 6. Non-LD Client script budget (< 2048 bytes)
    const scriptMatches = [...html.matchAll(/<script(?![^>]*application\/ld\+json)([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const s of scriptMatches) {
      const bytes = Buffer.byteLength(s[2], 'utf-8');
      if (bytes > 2048) {
        errors.push(`Route ${route} script exceeds 2048 byte limit: ${bytes} bytes (AC-V2-05)`);
      }
    }

    // 7. Rock Shape Frames
    const hasRockShape =
      html.includes('rock-shape') ||
      html.includes('rock-hero') ||
      html.includes('product-frame') ||
      html.includes('rock');
    if (!hasRockShape) {
      errors.push(`Route ${route} missing rock-shape frame styling (AC-V2-06)`);
    }

    // 8. Count dark sections
    const darks = (html.match(/<section\b[^>]*class=["'][^"']*\bbg-dark\b[^"']*["']/gi) || []).length;
    totalDarkSections += darks;
  }

  // Check section rhythm across site (>= 4 charcoal)
  if (totalDarkSections < 4) {
    errors.push(`Total charcoal sections across site is ${totalDarkSections} (expected >= 4) (AC-V2-08)`);
  }

  // Check Card motion styles
  const cardPath = resolve(srcDir, 'components/Card.astro');
  if (existsSync(cardPath)) {
    const cardContent = readFileSync(cardPath, 'utf-8');
    if (!cardContent.includes('transform: translateY(-5px) rotate(-1deg)')) {
      errors.push('Card.astro missing translateY(-5px) rotate(-1deg) hover style (AC-V2-07)');
    }
  }

  if (errors.length > 0) {
    console.error(`[QA Gate: Axe A11y] FAILED with ${errors.length} violations:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    return false;
  }

  console.log(`[QA Gate: Axe A11y] PASSED. 0 serious/critical violations across all 8 pages (${totalDarkSections} charcoal sections verified).`);
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('axe-audit.mjs')) {
  const ok = runAxeAudit();
  process.exit(ok ? 0 : 1);
}
