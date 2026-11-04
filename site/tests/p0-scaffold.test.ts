import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const siteRoot = resolve(import.meta.dirname, '..');
const repoRoot = resolve(siteRoot, '..');

describe('P0 Scaffold & Tokens Verification Suite', () => {
  it('defines all required official brand tokens and contains zero forbidden hexes in tokens.css', () => {
    const tokensPath = resolve(siteRoot, 'src/styles/tokens.css');
    expect(existsSync(tokensPath)).toBe(true);
    const content = readFileSync(tokensPath, 'utf-8');

    const requiredHexes = ['#FFF32A', '#F37021', '#A1490C', '#C0B6BB', '#353939', '#FFFFFF'];
    for (const hex of requiredHexes) {
      expect(content.toUpperCase()).toContain(hex);
    }

    const requiredTokens = [
      '--color-yellow',
      '--color-orange',
      '--color-brown',
      '--color-lilac',
      '--color-charcoal',
      '--color-white',
      '--bg-main',
      '--bg-warm',
      '--bg-energy',
      '--bg-earth',
      '--bg-dark',
      '--text-on-light',
      '--text-on-yellow',
      '--text-on-dark',
      '--text-on-dark-muted',
      '--font-heading',
      '--font-body',
      '--tracking-descriptor',
      '--shadow-playful',
      '--shadow-hover',
      '--border-radius-blob',
      '--border-radius-blob-hero',
    ];
    for (const token of requiredTokens) {
      expect(content).toContain(token);
    }

    expect(content).toContain(
      '--border-radius-blob: 40% 60% 70% 30% / 40% 50% 60% 50%;'
    );
    expect(content).toContain(
      '--border-radius-blob-hero: 46% 54% 42% 58% / 48% 40% 60% 52%;'
    );
    expect(content).toContain(
      "--font-heading: 'Urbanist', 'Outfit', 'Montserrat', sans-serif;"
    );
    expect(content).toContain('--spacing-md: 2rem;');
    expect(content).toContain('--spacing-lg: 4rem;');
    expect(content).toContain('--spacing-xl: 6rem;');

    const forbiddenHexes = ['#FFDC00', '#E05B2B', '#D4A373', '#0C0E12', '#FF6B35'];
    for (const badHex of forbiddenHexes) {
      expect(content.toUpperCase()).not.toContain(badHex);
    }
  });

  it('enforces WCAG focus-visible, skip-link, reduced-motion, and 320px reflow rules in global.css', () => {
    const globalCssPath = resolve(siteRoot, 'src/styles/global.css');
    expect(existsSync(globalCssPath)).toBe(true);
    const content = readFileSync(globalCssPath, 'utf-8');

    expect(content).toContain("@import './tokens.css';");
    expect(content).toContain(':focus-visible');
    expect(content).toContain('.skip-link');
    expect(content).toContain('prefers-reduced-motion: reduce');
    expect(content).toContain('overflow-x: hidden');
  });

  it('configures BaseLayout.astro with lang="es-EC", skip-link, and semantic landmarks', () => {
    const layoutPath = resolve(siteRoot, 'src/layouts/BaseLayout.astro');
    expect(existsSync(layoutPath)).toBe(true);
    const content = readFileSync(layoutPath, 'utf-8');

    expect(content).toContain('lang="es-EC"');
    expect(content).toContain('href="#contenido"');
    expect(content).toContain('Saltar al contenido');
    expect(content).toContain('<main id="contenido">');
    expect(content).toContain('<header role="banner">');
    expect(content).toContain('<footer role="contentinfo">');
    expect(content).not.toMatch(/:\s*any\b/);
  });

  it('includes non-empty Cloudflare Pages _headers and _redirects files', () => {
    const headersPath = resolve(siteRoot, 'public/_headers');
    const redirectsPath = resolve(siteRoot, 'public/_redirects');

    expect(existsSync(headersPath)).toBe(true);
    expect(existsSync(redirectsPath)).toBe(true);
    expect(statSync(headersPath).size).toBeGreaterThan(0);
    expect(statSync(redirectsPath).size).toBeGreaterThan(0);

    const headersContent = readFileSync(headersPath, 'utf-8');
    expect(headersContent).toContain('X-Content-Type-Options: nosniff');
    expect(headersContent).toContain('X-Frame-Options: SAMEORIGIN');
    expect(headersContent).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headersContent).toContain('Cache-Control: public, max-age=31536000, immutable');

    const redirectsContent = readFileSync(redirectsPath, 'utf-8');
    expect(redirectsContent).toContain('/outdoor-store /tienda-escalada-quito 301');
    expect(redirectsContent).toContain('/outdoor-store/ /tienda-escalada-quito 301');
  });

  it('protects Brand-docs-do-not-upload-anywhere/ in root .gitignore (AC-17)', () => {
    const gitignorePath = resolve(repoRoot, '.gitignore');
    expect(existsSync(gitignorePath)).toBe(true);
    const lines = readFileSync(gitignorePath, 'utf-8').split(/\r?\n/);
    expect(lines).toContain('Brand-docs-do-not-upload-anywhere/');
    expect(lines).toContain('site/node_modules/');
    expect(lines).toContain('site/dist/');
    expect(lines).toContain('site/.astro/');
  });
});
