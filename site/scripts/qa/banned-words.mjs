#!/usr/bin/env node
/**
 * QA Gate: Banned Words, Vocabulary & Commercial Perimeter Scanner
 * Enforces AC-02, AC-10, AC-V2-15, OD-03, OD-07
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const siteDir = resolve(import.meta.dirname, '../..');
const srcDir = resolve(siteDir, 'src');
const distDir = resolve(siteDir, 'dist');

const BANNED_VOCABULARY = [
  // Climbing terminology
  'magnesia',
  'soga',
  'auto-belay',
  'rocódromo',
  // Argentine voseo
  'tenés',
  'querés',
  'sumate',
  'escalá',
  // Absolute safety claims
  'cero riesgos',
  'completamente seguro',
  '100% seguro',
  'garantizad',
  'riesgo cero',
  // Hyperbolic & colloquial jargon
  'somos la bomba',
  'brutal',
  'mega bonus',
  'finde',
  'parchar',
  'parche',
  'líder indiscutible',
  'estándar mundial de oro',
  'premium',
  'experiencia única',
  'inolvidable',
  'lorem ipsum',
  '[validar]',
];

const ECOMMERCE_PERIMETER = [
  'carrito',
  'checkout',
  'comprar ahora',
  'add to cart',
  'tienda online',
  'comprar online',
  'envío a domicilio',
  'envio a domicilio',
  'precio:',
  'precios:',
  'buy now',
];

const DEPRECATED_PHONES = [
  '98 319 4361',
  '983194361',
  '98 471 9495',
  '984719495',
];

function getFilesRecursively(dir, extensions) {
  if (!existsSync(dir)) return [];
  const files = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getFilesRecursively(fullPath, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(fullPath);
    }
  }
  return files;
}

export function runBannedWordsCheck() {
  console.log('[QA Gate: Banned Words] Scanning src/ and dist/ ...');
  const targetDirs = [srcDir, distDir];
  const extensions = ['.astro', '.ts', '.css', '.md', '.yaml', '.html', '.txt'];
  const violations = [];

  for (const dir of targetDirs) {
    const files = getFilesRecursively(dir, extensions);
    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      const lines = content.split('\n');

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lower = line.toLowerCase();

        // 1. Vocabulary
        for (const term of BANNED_VOCABULARY) {
          if (lower.includes(term.toLowerCase())) {
            violations.push({
              file,
              line: i + 1,
              category: 'BANNED_VOCABULARY',
              term,
              snippet: line.trim(),
            });
          }
        }

        // 2. Pax boundary
        if (/\bpax\b/i.test(line)) {
          violations.push({
            file,
            line: i + 1,
            category: 'BANNED_PAX',
            term: 'pax',
            snippet: line.trim(),
          });
        }

        // 3. E-commerce in dist HTML files (AC-V2-15)
        if (file.includes('dist') && file.endsWith('.html')) {
          for (const term of ECOMMERCE_PERIMETER) {
            if (lower.includes(term.toLowerCase())) {
              violations.push({
                file,
                line: i + 1,
                category: 'ECOMMERCE_PERIMETER',
                term,
                snippet: line.trim(),
              });
            }
          }
        }

        // 4. Deprecated phones
        for (const phone of DEPRECATED_PHONES) {
          if (line.includes(phone)) {
            violations.push({
              file,
              line: i + 1,
              category: 'DEPRECATED_PHONE',
              term: phone,
              snippet: line.trim(),
            });
          }
        }
      }
    }
  }

  if (violations.length > 0) {
    console.error(`[QA Gate: Banned Words] FAILED with ${violations.length} violations:`);
    for (const v of violations.slice(0, 10)) {
      console.error(`  - [${v.category}] ${v.file}:${v.line} -> "${v.term}" in "${v.snippet}"`);
    }
    return false;
  }

  console.log('[QA Gate: Banned Words] PASSED. Zero banned words, e-commerce terms, or legacy phones.');
  return true;
}

if (process.argv[1] && process.argv[1].endsWith('banned-words.mjs')) {
  const ok = runBannedWordsCheck();
  process.exit(ok ? 0 : 1);
}
