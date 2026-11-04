import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export interface WcagValidationResult {
  route: string;
  h1Count: number;
  hasSkipLink: boolean;
  hasHeaderBanner: boolean;
  hasMainContent: boolean;
  hasFooterContentInfo: boolean;
  hasLangEsEc: boolean;
  imagesMissingAltOrDimensions: string[];
  detailsFaqCount: number;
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

export function validateWcagSemantics(distDir: string): WcagValidationResult[] {
  const results: WcagValidationResult[] = [];

  for (const { route, distFile } of CANONICAL_ROUTES) {
    const filePath = resolve(distDir, distFile);
    if (!existsSync(filePath)) {
      results.push({
        route,
        h1Count: 0,
        hasSkipLink: false,
        hasHeaderBanner: false,
        hasMainContent: false,
        hasFooterContentInfo: false,
        hasLangEsEc: false,
        imagesMissingAltOrDimensions: [`File not found: ${distFile}`],
        detailsFaqCount: 0,
      });
      continue;
    }

    const html = readFileSync(filePath, 'utf-8');

    const h1Count = (html.match(/<h1\b/gi) || []).length;
    const hasSkipLink = /<a\b[^>]*class=["'][^"']*skip-link[^"']*["'][^>]*href=["']#contenido["']/i.test(
      html
    );
    const hasHeaderBanner = /<header\b[^>]*role=["']banner["']/i.test(html);
    const hasMainContent = /<main\b[^>]*id=["']contenido["']/i.test(html);
    const hasFooterContentInfo = /<footer\b[^>]*role=["']contentinfo["']/i.test(html);
    const hasLangEsEc = html.includes('lang="es-EC"');

    const imagesMissingAltOrDimensions: string[] = [];
    const imgMatches = [...html.matchAll(/<img\b([^>]*)>/gi)];
    for (const imgMatch of imgMatches) {
      const attrs = imgMatch[1];
      const hasAlt = /\balt=["'][^"']*["']/i.test(attrs);
      const hasWidth = /\bwidth=["']?\d+["']?/i.test(attrs);
      const hasHeight = /\bheight=["']?\d+["']?/i.test(attrs);
      if (!hasAlt || !hasWidth || !hasHeight) {
        imagesMissingAltOrDimensions.push(imgMatch[0]);
      }
    }

    const detailsFaqCount = (html.match(/<details\b[^>]*class=["'][^"']*faq-item/gi) || []).length;

    results.push({
      route,
      h1Count,
      hasSkipLink,
      hasHeaderBanner,
      hasMainContent,
      hasFooterContentInfo,
      hasLangEsEc,
      imagesMissingAltOrDimensions,
      detailsFaqCount,
    });
  }

  return results;
}
