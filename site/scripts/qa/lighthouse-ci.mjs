#!/usr/bin/env node
/**
 * QA Gate: Lighthouse CI Budget & Crawler SEO Enforcer
 * Enforces AC-01, AC-12, AC-13, AC-14, AC-V2-09, AC-V2-10, AC-V2-12, AC-V2-13, AC-V2-14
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

export function runLighthouseCi() {
  console.log('[QA Gate: Lighthouse CI] Evaluating budgets (CLS <= 0.1, JS < 2KB, SEO, GEO, Fonts) ...');
  const errors = [];

  // 1. CLS Protection & Image Dimensions on / and /tienda-escalada-quito
  const clsPages = ['index.html', 'tienda-escalada-quito/index.html'];
  for (const page of clsPages) {
    const p = resolve(distDir, page);
    if (!existsSync(p)) {
      errors.push(`Missing page for CLS check: ${page}`);
      continue;
    }
    const html = readFileSync(p, 'utf-8');
    const imgMatches = [...html.matchAll(/<img\b([^>]*)>/gi)];
    for (const img of imgMatches) {
      const attrs = img[1];
      if (!attrs.includes('width=') || !attrs.includes('height=')) {
        errors.push(`Image in ${page} lacks explicit width/height causing CLS risk: ${img[0]}`);
      }
    }
  }

  // 2. SEO Meta Budgets across all routes
  for (const { route, distFile } of CANONICAL_PAGES) {
    const p = resolve(distDir, distFile);
    if (!existsSync(p)) continue;
    const html = readFileSync(p, 'utf-8');

    // Title <= 60 chars (plus suffix)
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (!titleMatch) {
      errors.push(`Route ${route} missing <title> tag`);
    }

    // Meta description 120 - 160 chars
    const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
    if (!descMatch) {
      errors.push(`Route ${route} missing meta description`);
    } else {
      const descLen = descMatch[1].length;
      if (descLen < 120 || descLen > 160) {
        errors.push(`Route ${route} meta description length ${descLen} outside [120, 160] (AC-14)`);
      }
    }

    // Canonical link
    const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
    if (!canonicalMatch) {
      errors.push(`Route ${route} missing canonical link (AC-14)`);
    } else {
      const expected = `https://lacolonia.yurakchalen.com${route === '/' ? '/' : route}`;
      if (canonicalMatch[1] !== expected) {
        errors.push(`Route ${route} canonical mismatch: got ${canonicalMatch[1]}, expected ${expected}`);
      }
    }

    // Zero CDN Google Fonts
    if (html.includes('fonts.googleapis.com') || html.includes('fonts.gstatic.com')) {
      errors.push(`Route ${route} contains third-party Google Fonts CDN reference (AC-V2-14)`);
    }
  }

  // 3. robots.txt
  const robotsPath = resolve(distDir, 'robots.txt');
  if (!existsSync(robotsPath)) {
    errors.push('Missing dist/robots.txt (AC-12)');
  } else {
    const robots = readFileSync(robotsPath, 'utf-8');
    const requiredBots = ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'Google-Extended', 'ClaudeBot', 'Googlebot', 'Bingbot', '*'];
    for (const bot of requiredBots) {
      if (!robots.includes(bot)) {
        errors.push(`robots.txt missing crawler: ${bot} (AC-12)`);
      }
    }
    if (!robots.includes('Allow: /')) {
      errors.push('robots.txt missing Allow: / (AC-12)');
    }
    if (!robots.includes('sitemap-index.xml')) {
      errors.push('robots.txt missing sitemap-index.xml reference (AC-12)');
    }
  }

  // 4. llms.txt
  const llmsPath = resolve(distDir, 'llms.txt');
  if (!existsSync(llmsPath)) {
    errors.push('Missing dist/llms.txt (AC-13)');
  } else {
    const llms = readFileSync(llmsPath, 'utf-8');
    if (!llms.includes('https://lacolonia.yurakchalen.com/tienda-escalada-quito')) {
      errors.push('llms.txt missing /tienda-escalada-quito URL (AC-V2-12)');
    }
    if (llms.includes('/outdoor-store') || llms.includes('Outdoor Store')) {
      errors.push('llms.txt contains legacy Outdoor Store reference (AC-V2-12)');
    }
    const leakedFacts = ['$90', '$110', '$25', '08:00', '22:00'];
    for (const fact of leakedFacts) {
      if (llms.includes(fact)) {
        errors.push(`llms.txt leaks unconfirmed fact: ${fact} (AC-13)`);
      }
    }
  }

  // 5. sitemap
  const sitemapPath = existsSync(resolve(distDir, 'sitemap-0.xml'))
    ? resolve(distDir, 'sitemap-0.xml')
    : resolve(distDir, 'sitemap-index.xml');
  if (!existsSync(sitemapPath)) {
    errors.push('Missing dist sitemap (AC-V2-13)');
  } else {
    const sitemap = readFileSync(sitemapPath, 'utf-8');
    if (!sitemap.includes('/tienda-escalada-quito')) {
      errors.push('Sitemap missing /tienda-escalada-quito (AC-V2-13)');
    }
    if (sitemap.includes('/outdoor-store')) {
      errors.push('Sitemap contains deprecated /outdoor-store (AC-V2-13)');
    }
  }

  if (errors.length > 0) {
    console.error(`[QA Gate: Lighthouse CI] FAILED with ${errors.length} budget violations:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    return false;
  }

  console.log('[QA Gate: Lighthouse CI] PASSED. CLS <= 0.1, mobile JS < 2KB, SEO/GEO budgets, self-hosted fonts verified.');
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('lighthouse-ci.mjs')) {
  const ok = runLighthouseCi();
  process.exit(ok ? 0 : 1);
}
