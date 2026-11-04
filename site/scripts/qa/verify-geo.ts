import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

export interface GeoVerificationResult {
  robotsValid: boolean;
  llmsTxtValid: boolean;
  sitemapValid: boolean;
  errors: string[];
}

const CANONICAL_ROUTES = [
  { route: '/', distFile: 'index.html' },
  { route: '/cursos', distFile: 'cursos/index.html' },
  { route: '/espacios', distFile: 'espacios/index.html' },
  { route: '/planes', distFile: 'planes/index.html' },
  { route: '/danza-aerea', distFile: 'danza-aerea/index.html' },
  { route: '/muro-movil', distFile: 'muro-movil/index.html' },
  { route: '/tienda-escalada-quito', distFile: 'tienda-escalada-quito/index.html' },
  { route: '/contacto', distFile: 'contacto/index.html' },
];

export function verifyGeoAssets(distDir: string): GeoVerificationResult {
  const errors: string[] = [];
  let robotsValid = true;
  let llmsTxtValid = true;
  let sitemapValid = true;

  const robotsPath = resolve(distDir, 'robots.txt');
  if (!existsSync(robotsPath)) {
    robotsValid = false;
    errors.push('robots.txt does not exist in dist');
  } else {
    const robots = readFileSync(robotsPath, 'utf-8');
    const requiredAgents = [
      'GPTBot',
      'OAI-SearchBot',
      'PerplexityBot',
      'Google-Extended',
      'ClaudeBot',
      'Googlebot',
      'Bingbot',
      '*',
    ];
    for (const agent of requiredAgents) {
      if (!robots.includes(agent)) {
        robotsValid = false;
        errors.push(`robots.txt missing agent: ${agent}`);
      }
    }
    if (!robots.includes('Allow: /')) {
      robotsValid = false;
      errors.push('robots.txt missing Allow: /');
    }
    if (!robots.includes('Sitemap: https://lacolonia.yurakchalen.com/sitemap-index.xml')) {
      robotsValid = false;
      errors.push('robots.txt missing sitemap directive');
    }
  }

  const llmsPath = resolve(distDir, 'llms.txt');
  if (!existsSync(llmsPath)) {
    llmsTxtValid = false;
    errors.push('llms.txt does not exist in dist');
  } else {
    const llms = readFileSync(llmsPath, 'utf-8');
    for (const { route } of CANONICAL_ROUTES) {
      const expectedUrl = `https://lacolonia.yurakchalen.com${route === '/' ? '/' : route}`;
      if (!llms.includes(expectedUrl)) {
        llmsTxtValid = false;
        errors.push(`llms.txt missing route URL: ${expectedUrl}`);
      }
    }

    const pendingTimes = ['08:00', '22:00', '21:00', '18:00'];
    for (const time of pendingTimes) {
      if (llms.includes(time)) {
        llmsTxtValid = false;
        errors.push(`llms.txt leaks pending time: ${time}`);
      }
    }

    const pendingPrices = ['$90', '$110', '$25', '90 USD', '110 USD', '25 USD'];
    for (const price of pendingPrices) {
      if (llms.includes(price)) {
        llmsTxtValid = false;
        errors.push(`llms.txt leaks pending price: ${price}`);
      }
    }
  }

  const sitemapIndexPath = resolve(distDir, 'sitemap-index.xml');
  if (!existsSync(sitemapIndexPath)) {
    sitemapValid = false;
    errors.push('sitemap-index.xml does not exist in dist');
  }

  for (const { distFile } of CANONICAL_ROUTES) {
    const p = resolve(distDir, distFile);
    if (!existsSync(p) || statSync(p).size === 0) {
      errors.push(`Missing or empty static HTML page: ${distFile}`);
    }
  }

  return {
    robotsValid,
    llmsTxtValid,
    sitemapValid,
    errors,
  };
}
