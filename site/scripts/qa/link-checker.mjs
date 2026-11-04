#!/usr/bin/env node
/**
 * QA Gate: Link Checker & Internal Linking Graph Validation
 * Enforces AC-16, AC-V2-03, AC-V2-10, AC-V2-13
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const siteDir = resolve(import.meta.dirname, '../..');
const distDir = resolve(siteDir, 'dist');
const redirectsPath = resolve(distDir, '_redirects');
const publicRedirectsPath = resolve(siteDir, 'public/_redirects');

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

export function runLinkChecker() {
  console.log('[QA Gate: Link Checker] Auditing internal links and redirects across dist/ ...');
  const errors = [];

  // 1. Check 301 redirect
  const rPath = existsSync(redirectsPath) ? redirectsPath : publicRedirectsPath;
  if (!existsSync(rPath)) {
    errors.push('Missing _redirects file');
  } else {
    const rContent = readFileSync(rPath, 'utf-8');
    if (!rContent.includes('/outdoor-store /tienda-escalada-quito 301')) {
      errors.push('Missing 301 redirect rule: /outdoor-store /tienda-escalada-quito 301 (AC-V2-03)');
    }
  }

  // 2. Check all canonical pages exist
  for (const { route, distFile } of CANONICAL_PAGES) {
    const filePath = resolve(distDir, distFile);
    if (!existsSync(filePath)) {
      errors.push(`Missing static HTML page: ${distFile}`);
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');

    // Assert zero /outdoor-store links
    if (html.includes('href="/outdoor-store"') || html.includes("href='/outdoor-store'")) {
      errors.push(`Deprecated route link href="/outdoor-store" found on ${route} (AC-V2-13)`);
    }

    // Assert zero generic anchor text
    const genericMatches = [...html.matchAll(/<a\b[^>]*>[\s\S]*?(clic aquí|click aquí|ver más|más información)[\s\S]*?<\/a>/gi)];
    for (const match of genericMatches) {
      errors.push(`Generic anchor text found on ${route}: "${match[0].trim()}" (AC-16)`);
    }

    // Check all internal hrefs resolve
    const hrefMatches = [...html.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)["']/gi)];
    for (const match of hrefMatches) {
      const targetPath = match[1];
      if (
        targetPath.startsWith('/_astro') ||
        targetPath.startsWith('/images') ||
        targetPath.startsWith('/og') ||
        targetPath.startsWith('/assets')
      ) {
        continue;
      }

      const expectedFile =
        targetPath === '/'
          ? resolve(distDir, 'index.html')
          : resolve(distDir, targetPath.replace(/^\//, ''), 'index.html');

      if (!existsSync(expectedFile)) {
        errors.push(`Broken internal link on ${route} -> ${targetPath} (file does not exist: ${expectedFile})`);
      }
    }
  }

  // 3. Check contextual store link on /espacios
  const espaciosPath = resolve(distDir, 'espacios/index.html');
  if (existsSync(espaciosPath)) {
    const espaciosHtml = readFileSync(espaciosPath, 'utf-8');
    if (!espaciosHtml.includes('href="/tienda-escalada-quito"')) {
      errors.push('Missing contextual link to /tienda-escalada-quito on /espacios (AC-V2-10)');
    }
  }

  if (errors.length > 0) {
    console.error(`[QA Gate: Link Checker] FAILED with ${errors.length} errors:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    return false;
  }

  console.log('[QA Gate: Link Checker] PASSED. Zero broken links, redirects verified, zero generic anchors.');
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('link-checker.mjs')) {
  const ok = runLinkChecker();
  process.exit(ok ? 0 : 1);
}
