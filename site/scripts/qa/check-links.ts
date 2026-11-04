import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { INTERNAL_LINKS, type RoutePath } from '../../src/data/links';

export interface LinkCheckResult {
  brokenLinks: { from: string; to: string }[];
  matrixCompliant: boolean;
  missingMatrixLinks: { from: string; missing: string }[];
  genericAnchors: { from: string; text: string }[];
}

const CANONICAL_ROUTES: Array<{ route: RoutePath; distFile: string }> = [
  { route: '/', distFile: 'index.html' },
  { route: '/cursos', distFile: 'cursos/index.html' },
  { route: '/espacios', distFile: 'espacios/index.html' },
  { route: '/planes', distFile: 'planes/index.html' },
  { route: '/danza-aerea', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', distFile: 'muro-movil/index.html' },
  { route: '/tienda-escalada-quito', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', distFile: 'contacto/index.html' },
];

export function checkInternalLinks(distDir: string): LinkCheckResult {
  const brokenLinks: { from: string; to: string }[] = [];
  const missingMatrixLinks: { from: string; missing: string }[] = [];
  const genericAnchors: { from: string; text: string }[] = [];

  for (const { route, distFile } of CANONICAL_ROUTES) {
    const filePath = resolve(distDir, distFile);
    if (!existsSync(filePath)) {
      brokenLinks.push({ from: route, to: distFile });
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');

    const requiredLinks = INTERNAL_LINKS[route] || [];
    for (const link of requiredLinks) {
      const linkRegex = new RegExp(`<a\\b[^>]*href=["']${link.to}["']`, 'i');
      if (!linkRegex.test(html)) {
        missingMatrixLinks.push({ from: route, missing: link.to });
      }
    }

    const genericMatches = [
      ...html.matchAll(
        /<a\b[^>]*>[\s\S]*?(clic aquí|click aquí|ver más|más información)[\s\S]*?<\/a>/gi
      ),
    ];
    for (const match of genericMatches) {
      genericAnchors.push({ from: route, text: match[1] });
    }

    const hrefMatches = [...html.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)["']/gi)];
    for (const match of hrefMatches) {
      const targetPath = match[1];
      if (
        targetPath.startsWith('/_astro') ||
        targetPath.startsWith('/images') ||
        targetPath.startsWith('/og')
      ) {
        continue;
      }
      const expectedFile =
        targetPath === '/'
          ? resolve(distDir, 'index.html')
          : resolve(distDir, targetPath.replace(/^\//, ''), 'index.html');
      if (!existsSync(expectedFile)) {
        brokenLinks.push({ from: route, to: targetPath });
      }
    }
  }

  return {
    brokenLinks,
    matrixCompliant: missingMatrixLinks.length === 0,
    missingMatrixLinks,
    genericAnchors,
  };
}
