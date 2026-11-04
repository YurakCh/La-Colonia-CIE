import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { parse as parseYaml } from 'yaml';
import { ROUTE_ENUM, pageFrontmatterSchema, faqCollectionSchema } from '../src/content.config';
import { business } from '../src/data/business';
import { getFactByPath, isRenderable } from '../src/lib/facts';

const siteRoot = resolve(import.meta.dirname, '..');
const pagesDir = resolve(siteRoot, 'src/content/pages');
const faqDir = resolve(siteRoot, 'src/content/faq');

export const ALL_SLUGS = [
  'index',
  'cursos',
  'espacios',
  'planes',
  'danza-aerea',
  'muro-movil',
  'tienda-escalada-quito',
  'contacto',
] as const;

export type PageSlug = (typeof ALL_SLUGS)[number];

export const SLUG_TO_ROUTE: Record<PageSlug, (typeof ROUTE_ENUM)[number]> = {
  index: '/',
  cursos: '/cursos',
  espacios: '/espacios',
  planes: '/planes',
  'danza-aerea': '/danza-aerea',
  'muro-movil': '/muro-movil',
  'tienda-escalada-quito': '/tienda-escalada-quito',
  contacto: '/contacto',
};

export function parseMarkdownFile(raw: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('Invalid Markdown file format: Missing YAML frontmatter block enclosed by ---');
  }
  const frontmatter = (parseYaml(match[1]) || {}) as Record<string, unknown>;
  const body = match[2];
  return { frontmatter, body };
}

export function parseFaqYaml(raw: string): unknown {
  return parseYaml(raw);
}

interface LoadedPage {
  exists: boolean;
  path: string;
  raw: string;
  frontmatter: Record<string, any> | null;
  body: string;
}

interface LoadedFaq {
  exists: boolean;
  path: string;
  raw: string;
  data: Record<string, any> | null;
}

function loadPageFile(slug: PageSlug): LoadedPage {
  const filePath = resolve(pagesDir, `${slug}.md`);
  if (!existsSync(filePath)) {
    return { exists: false, path: filePath, raw: '', frontmatter: null, body: '' };
  }
  const raw = readFileSync(filePath, 'utf-8');
  const parsed = parseMarkdownFile(raw);
  return { exists: true, path: filePath, raw, frontmatter: parsed.frontmatter, body: parsed.body };
}

function loadFaqFile(slug: PageSlug): LoadedFaq {
  const filePath = resolve(faqDir, `${slug}.yaml`);
  if (!existsSync(filePath)) {
    return { exists: false, path: filePath, raw: '', data: null };
  }
  const raw = readFileSync(filePath, 'utf-8');
  const data = parseFaqYaml(raw) as Record<string, any>;
  return { exists: true, path: filePath, raw, data };
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function checkPrimaryKeyword(slug: PageSlug, text: string): boolean {
  const norm = normalizeText(text);
  switch (slug) {
    case 'index':
      return norm.includes('escalada') && norm.includes('quito');
    case 'cursos':
      return (norm.includes('clases') || norm.includes('cursos')) && norm.includes('quito');
    case 'espacios':
      return (norm.includes('muro') || norm.includes('boulder')) && norm.includes('quito');
    case 'planes':
      return (
        (norm.includes('planes') || norm.includes('precio') || norm.includes('precios')) &&
        norm.includes('escalada')
      );
    case 'danza-aerea':
      return (norm.includes('danza aerea') || norm.includes('telas aereas')) && norm.includes('quito');
    case 'muro-movil':
      return (
        norm.includes('muro movil') ||
        norm.includes('team building') ||
        (norm.includes('muro') && norm.includes('movil'))
      );
    case 'tienda-escalada-quito':
      return (
        (norm.includes('tienda') && norm.includes('escalada') && norm.includes('quito')) ||
        ((norm.includes('pies de gato') || norm.includes('arneses') || norm.includes('magnesio')) &&
          (norm.includes('tienda') || norm.includes('escalada')))
      );
    case 'contacto':
      return (
        (norm.includes('contacto') || norm.includes('horarios') || norm.includes('whatsapp')) &&
        (norm.includes('quito') || norm.includes('la colonia'))
      );
    default:
      return false;
  }
}

const FORBIDDEN_UNCONFIRMED_NUMBERS = [
  '18 m',
  '18 metros',
  '18m',
  '$5',
  '$7',
  '$7.50',
  '$8',
  '$10',
];

const BANNED_VOCABULARY_SUBSTRINGS = [
  'magnesia',
  'soga',
  'parchar',
  'parche',
  'finde',
  'somos la bomba',
  'brutal',
  'mega bonus',
  '/pax',
  'cero riesgos',
  'completamente seguro',
  '100% seguro',
  'garantizad',
  'riesgo cero',
  'lorem ipsum',
  '[validar]',
  'auto-belay',
  'rocódromo',
  'rocodromo',
  'líder indiscutible',
  'lider indiscutible',
  'estándar mundial de oro',
  'estandar mundial de oro',
  'premium',
  'experiencia única',
  'experiencia unica',
  'inolvidable',
  'tenés',
  'querés',
  'podés',
  'sumate',
  'anotate',
  'reservá',
  'escalá',
  'vení',
  'mirá',
  'probá',
  'laburo',
  'copado',
  'chabón',
  'chabon',
  'boludo',
  'quilombo',
];

const BANNED_STANDALONE_REGEXES = [
  /\bpax\b/i,
  /\bche\b/i,
  /\bvos\b/i,
  /\bsos\b/i,
  /\bvosotros\b/i,
];

const FORBIDDEN_LEGACY_PHONES = [
  '98 319 4361',
  '98 471 9495',
  '983194361',
  '984719495',
];

describe('SPEC-P3-01: Pages Collection Existence, Frontmatter Schema & SEO Rules', () => {
  it('verifies that all 8 pages/<slug>.md files exist on disk', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `Expected page file to exist: ${page.path}`).toBe(true);
    }
  });

  it('validates page frontmatter conforms to pageFrontmatterSchema for all 8 pages', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const parsed = pageFrontmatterSchema.safeParse(page.frontmatter);
      expect(parsed.success, `Frontmatter schema failed for ${slug}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
    }
  });

  it('enforces exact 1-to-1 route mapping and ogImage: "/og/<slug>.jpg" for all 8 pages', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      expect(page.frontmatter.route).toBe(SLUG_TO_ROUTE[slug]);
      expect(page.frontmatter.ogImage).toBe(`/og/${slug}.jpg`);
    }
  });

  it('enforces 100% uniqueness of titles, descriptions, and h1s across all 8 pages (R-S1, AC-14)', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const h1s = new Set<string>();

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      titles.add(page.frontmatter.title);
      descriptions.add(page.frontmatter.description);
      h1s.add(page.frontmatter.h1);
    }

    expect(titles.size).toBe(ALL_SLUGS.length);
    expect(descriptions.size).toBe(ALL_SLUGS.length);
    expect(h1s.size).toBe(ALL_SLUGS.length);
  });

  it('enforces title (10..60), description (120..160), and h1 (>=5) length boundaries across all 8 pages', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const { title, description, h1 } = page.frontmatter;
      expect(title.length).toBeGreaterThanOrEqual(10);
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThanOrEqual(120);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(h1.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('verifies primary keyword presence in title and h1 for all 8 pages (SDD §3.5)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const titleHasKeyword = checkPrimaryKeyword(slug, page.frontmatter.title);
      const h1HasKeyword = checkPrimaryKeyword(slug, page.frontmatter.h1);

      expect(titleHasKeyword, `Title for ${slug} must target primary keyword: "${page.frontmatter.title}"`).toBe(true);
      expect(h1HasKeyword, `H1 for ${slug} must target primary keyword: "${page.frontmatter.h1}"`).toBe(true);
    }
  });

  it('enforces Markdown body structural rules: >= 250 chars, >= 2 h2 headings, zero h1 headings (A-02, AC-14)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists) return;

      expect(page.body.trim().length, `Body of ${slug}.md must be at least 250 chars`).toBeGreaterThanOrEqual(250);

      const h2Matches = page.body.match(/^##\s+.+/gm) || [];
      expect(h2Matches.length, `Body of ${slug}.md must have >= 2 ## headings`).toBeGreaterThanOrEqual(2);

      const h1Matches = page.body.match(/^#\s+.+/gm) || [];
      expect(h1Matches.length, `Body of ${slug}.md must NOT have # headings (preserve single-h1 landmark)`).toBe(0);
    }
  });

  it('verifies legacy outdoor-store.md does not exist and validates tienda-escalada-quito metadata (M-V2-P3-01)', () => {
    const legacyPath = resolve(pagesDir, 'outdoor-store.md');
    expect(existsSync(legacyPath), 'Legacy outdoor-store.md must NOT exist on disk').toBe(false);

    const storePage = loadPageFile('tienda-escalada-quito');
    expect(storePage.exists, 'tienda-escalada-quito.md must exist on disk').toBe(true);
    if (!storePage.exists || !storePage.frontmatter) return;

    expect(storePage.frontmatter.route).toBe('/tienda-escalada-quito');
    expect(storePage.frontmatter.title).toBe('Tienda de escalada en Quito: pies de gato y magnesio');
    expect(storePage.frontmatter.h1).toBe('Tienda de escalada en Quito: pies de gato, arneses y magnesio');
    expect(storePage.frontmatter.ogImage).toBe('/og/tienda-escalada-quito.jpg');
    expect(storePage.frontmatter.description.length).toBeGreaterThanOrEqual(120);
    expect(storePage.frontmatter.description.length).toBeLessThanOrEqual(160);
  });
});

describe('SPEC-P3-02: Citable factBlock Contract & Physical Store Boundaries (R-C8, R-D2, R-D4, AC-V2-11, AC-V2-13)', () => {
  it('enforces factBlock contains exactly 2 to 3 sentences across all 8 pages', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const factBlock: string = page.frontmatter.factBlock || '';
      expect(typeof factBlock).toBe('string');
      expect(factBlock.length).toBeGreaterThanOrEqual(20);

      const sentences = factBlock
        .split(/[.!?]+(?:\s+|$)/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      expect(
        sentences.length,
        `factBlock for ${slug} must contain 2 to 3 sentences (got ${sentences.length}): "${factBlock}"`
      ).toBeGreaterThanOrEqual(2);
      expect(sentences.length).toBeLessThanOrEqual(3);
    }
  });

  it('enforces entity name, Quito locality, and Plaza de las Américas landmark in factBlock', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const factBlock: string = page.frontmatter.factBlock || '';
      const hasEntityName =
        factBlock.includes('La Colonia Centro Integral de Escalada') ||
        factBlock.includes('La Colonia CIE');
      expect(hasEntityName, `factBlock in ${slug} must mention official entity name`).toBe(true);

      const norm = normalizeText(factBlock);
      expect(norm.includes('quito'), `factBlock in ${slug} must mention Quito`).toBe(true);
      expect(
        norm.includes('frente a plaza de las americas'),
        `factBlock in ${slug} must mention "frente a Plaza de las Américas"`
      ).toBe(true);
    }
  });

  it('strictly forbids unconfirmed numbers in factBlock across all 8 pages (R-D2, R-D4)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      expect(page.exists, `File does not exist: ${page.path}`).toBe(true);
      if (!page.exists || !page.frontmatter) return;

      const factBlock: string = page.frontmatter.factBlock || '';
      for (const forbidden of FORBIDDEN_UNCONFIRMED_NUMBERS) {
        expect(
          factBlock.toLowerCase(),
          `factBlock in ${slug} contains unconfirmed figure "${forbidden}"`
        ).not.toContain(forbidden.toLowerCase());
      }
    }
  });

  it('enforces zero e-commerce vocabulary and mandatory WhatsApp/reception CTA on tienda-escalada-quito.md (M-V2-P3-02, AC-V2-11)', () => {
    const storePage = loadPageFile('tienda-escalada-quito');
    expect(storePage.exists, 'tienda-escalada-quito.md must exist').toBe(true);
    if (!storePage.exists) return;

    const ecommerceRegex = /(precio|\$\s?\d|carrito|comprar online|tienda online|env[ií]o)/i;
    expect(
      ecommerceRegex.test(storePage.raw),
      'tienda-escalada-quito.md must NOT contain e-commerce terms, prices, or dollar signs'
    ).toBe(false);

    expect(
      storePage.raw.includes('Consulta stock y talla en recepción o por WhatsApp'),
      'tienda-escalada-quito.md must include mandatory CTA: "Consulta stock y talla en recepción o por WhatsApp"'
    ).toBe(true);
  });

  it('enforces 100% eradication of "Outdoor Store" across all markdown pages and FAQ collections (M-V2-P3-03, AC-V2-13)', () => {
    const outdoorStoreRegex = /outdoor\s*store/i;

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      if (page.exists) {
        expect(
          outdoorStoreRegex.test(page.raw),
          `Literal "Outdoor Store" branding found in page ${slug}.md`
        ).toBe(false);
      }

      if (faq.exists) {
        expect(
          outdoorStoreRegex.test(faq.raw),
          `Literal "Outdoor Store" branding found in FAQ ${slug}.yaml`
        ).toBe(false);
      }
    }
  });
});

describe('SPEC-P3-03: FAQ Collection Schema, Routing, AEO & Fact Binding Contract', () => {
  it('verifies that all 8 faq/<slug>.yaml files exist on disk', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `Expected FAQ file to exist: ${faq.path}`).toBe(true);
    }
  });

  it('verifies legacy outdoor-store.yaml does not exist and validates tienda-escalada-quito FAQ collection (M-V2-P3-04)', () => {
    const legacyPath = resolve(faqDir, 'outdoor-store.yaml');
    expect(existsSync(legacyPath), 'Legacy outdoor-store.yaml must NOT exist on disk').toBe(false);

    const storeFaq = loadFaqFile('tienda-escalada-quito');
    expect(storeFaq.exists, 'tienda-escalada-quito.yaml must exist on disk').toBe(true);
    if (!storeFaq.exists || !storeFaq.data) return;

    expect(storeFaq.data.route).toBe('/tienda-escalada-quito');
    expect(storeFaq.data.headingId).toBe('faq-title');
    expect(storeFaq.data.items.length).toBeGreaterThanOrEqual(4);
  });

  it('validates FAQ collection payload against faqCollectionSchema for all 8 files', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data) return;

      const parsed = faqCollectionSchema.safeParse(faq.data);
      expect(parsed.success, `FAQ schema validation failed for ${slug}: ${JSON.stringify(parsed.error?.issues)}`).toBe(true);
    }
  });

  it('enforces 1-to-1 route mapping and headingId === "faq-title" for all 8 FAQ files', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data) return;

      expect(faq.data.route).toBe(SLUG_TO_ROUTE[slug]);
      expect(faq.data.headingId).toBe('faq-title');
    }
  });

  it('verifies each FAQ file defines >= 4 items with unique kebab-case IDs', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      expect(faq.data.items.length, `FAQ ${slug}.yaml must define >= 4 items`).toBeGreaterThanOrEqual(4);

      const itemIds = faq.data.items.map((i: any) => i.id);
      const uniqueIds = new Set(itemIds);
      expect(uniqueIds.size, `Duplicate item IDs found in ${slug}.yaml`).toBe(itemIds.length);

      for (const id of itemIds) {
        expect(id).toMatch(/^[a-z0-9-]+$/);
      }
    }
  });

  it('enforces AEO direct-answer contract: 35..70 words per answer without leading/trailing questions (R-C9, P3-2)', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      for (const item of faq.data.items) {
        const answer = typeof item.a === 'string' ? item.a.trim() : '';
        const wordCount = answer.split(/\s+/).filter((w: string) => w.length > 0).length;

        expect(
          wordCount,
          `Answer word count in ${slug}.yaml item "${item.id}" must be between 35 and 70 (got ${wordCount})`
        ).toBeGreaterThanOrEqual(35);
        expect(wordCount).toBeLessThanOrEqual(70);

        expect(answer.startsWith('¿'), `Answer in ${slug}.yaml item "${item.id}" must not start with ¿`).toBe(false);
        expect(answer.startsWith('?'), `Answer in ${slug}.yaml item "${item.id}" must not start with ?`).toBe(false);

        const firstSentence = answer.split(/[.!?]+(?:\s+|$)/)[0]?.trim() || '';
        expect(
          firstSentence.endsWith('?'),
          `First sentence in ${slug}.yaml item "${item.id}" must be a direct declarative statement, not a question`
        ).toBe(false);
      }
    }
  });

  it('verifies every dotPath in requires[] resolves to a defined Fact in business.ts', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      for (const item of faq.data.items) {
        if (Array.isArray(item.requires)) {
          for (const dotPath of item.requires) {
            expect(typeof dotPath).toBe('string');
            expect(dotPath.trim().length).toBeGreaterThan(0);

            const fact = getFactByPath(business, dotPath);
            expect(
              fact,
              `requires dotPath "${dotPath}" in ${slug}.yaml item "${item.id}" must resolve to a valid Fact in business.ts`
            ).toBeDefined();
          }
        }
      }
    }
  });

  it('guarantees at least 3 renderable FAQ items per page after dynamic fact filtering (R-D6, P3-2)', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      const renderableItems = faq.data.items.filter((item: any) => {
        if (!item.requires || !Array.isArray(item.requires) || item.requires.length === 0) {
          return true;
        }
        return item.requires.every((p: string) => isRenderable(getFactByPath(business, p)));
      });

      expect(
        renderableItems.length,
        `Page ${slug}.yaml must retain >= 3 renderable FAQ items after filtering unknown facts (got ${renderableItems.length})`
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('exercises dynamic filtering: every page defines >= 1 FAQ item gated by an unknown fact (R-D6)', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      const hasUnknownGatedItem = faq.data.items.some((item: any) => {
        if (!item.requires || !Array.isArray(item.requires) || item.requires.length === 0) {
          return false;
        }
        return item.requires.some((p: string) => {
          const fact = getFactByPath(business, p);
          return fact?.status === 'unknown';
        });
      });

      expect(
        hasUnknownGatedItem,
        `Page ${slug}.yaml must define at least 1 FAQ item whose requires references an unknown fact in business.ts`
      ).toBe(true);
    }
  });

  it('strictly forbids unconfirmed numbers in renderable FAQ items (R-D2, R-D4, R-C9)', () => {
    for (const slug of ALL_SLUGS) {
      const faq = loadFaqFile(slug);
      expect(faq.exists, `File does not exist: ${faq.path}`).toBe(true);
      if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

      const renderableItems = faq.data.items.filter((item: any) => {
        if (!item.requires || !Array.isArray(item.requires) || item.requires.length === 0) {
          return true;
        }
        return item.requires.every((p: string) => isRenderable(getFactByPath(business, p)));
      });

      for (const item of renderableItems) {
        const text = `${item.q} ${item.a}`;
        for (const forbidden of FORBIDDEN_UNCONFIRMED_NUMBERS) {
          expect(
            text.toLowerCase(),
            `Renderable FAQ item "${item.id}" in ${slug}.yaml contains unconfirmed figure "${forbidden}"`
          ).not.toContain(forbidden.toLowerCase());
        }
      }
    }
  });
});

describe('SPEC-P3-04: Mandatory Climbing Glossary, First-Mention & Injected Cross-Domain FAQ', () => {
  it('ensures all mandatory climbing glossary terms appear across the 16 content files (R-C2, AC-20)', () => {
    let combinedContent = '';

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      if (page.exists) combinedContent += `\n${page.raw}`;
      if (faq.exists) combinedContent += `\n${faq.raw}`;
    }

    const mandatoryTerms = [
      'magnesio',
      'cuerda',
      'pies de gato (zapatos de escalada)',
      'muro',
      'ruta',
      'autoaseguro',
      'boulder',
      'pase diario',
      'clase de prueba',
    ];

    const normalizedCombined = normalizeText(combinedContent);

    for (const term of mandatoryTerms) {
      const normalizedTerm = normalizeText(term);
      expect(
        normalizedCombined.includes(normalizedTerm),
        `Mandatory climbing glossary term "${term}" must appear across the content collection`
      ).toBe(true);
    }
  });

  it('enforces first-mention gloss "pies de gato (zapatos de escalada)" in cursos.md, espacios.md, tienda-escalada-quito.md (OD-06, R-C2)', () => {
    const targetSlugs: PageSlug[] = ['cursos', 'espacios', 'tienda-escalada-quito'];

    for (const slug of targetSlugs) {
      const page = loadPageFile(slug);
      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      if (!page.exists) return;

      const norm = normalizeText(page.raw);
      const glossTerm = normalizeText('pies de gato (zapatos de escalada)');
      const baseTerm = normalizeText('pies de gato');

      const firstGlossIndex = norm.indexOf(glossTerm);
      const firstBaseIndex = norm.indexOf(baseTerm);

      expect(
        firstGlossIndex,
        `Expected "${glossTerm}" to appear in ${slug}.md`
      ).toBeGreaterThanOrEqual(0);

      expect(
        firstBaseIndex,
        `In ${slug}.md, first occurrence of "pies de gato" must be the full gloss "pies de gato (zapatos de escalada)"`
      ).toBe(firstGlossIndex);
    }
  });

  it('verifies injected cross-domain FAQ in espacios.yaml pointing to the gym climbing shop (M-V2-P3-05, AC-V2-14)', () => {
    const faq = loadFaqFile('espacios');
    expect(faq.exists, 'espacios.yaml must exist on disk').toBe(true);
    if (!faq.exists || !faq.data || !Array.isArray(faq.data.items)) return;

    const targetItem = faq.data.items.find(
      (item: any) => item.id === 'donde-compro-pies-de-gato-quito'
    );
    expect(
      targetItem,
      'espacios.yaml must contain item with id "donde-compro-pies-de-gato-quito"'
    ).toBeDefined();
    if (!targetItem) return;

    expect(targetItem.q).toBe('¿Dónde compro pies de gato en Quito?');

    const answer = typeof targetItem.a === 'string' ? targetItem.a.trim() : '';
    const wordCount = answer.split(/\s+/).filter((w: string) => w.length > 0).length;
    expect(wordCount, `Answer word count must be between 35 and 70 (got ${wordCount})`).toBeGreaterThanOrEqual(35);
    expect(wordCount).toBeLessThanOrEqual(70);

    expect(answer.startsWith('¿'), 'Answer must not start with ¿').toBe(false);
    expect(answer.startsWith('?'), 'Answer must not start with ?').toBe(false);
    const firstSentence = answer.split(/[.!?]+(?:\s+|$)/)[0]?.trim() || '';
    expect(firstSentence.endsWith('?'), 'First sentence must be declarative, not a question').toBe(false);

    const normAnswer = normalizeText(answer);
    const pointsToGymStore =
      (normAnswer.includes('tienda') || normAnswer.includes('pro-shop') || normAnswer.includes('pro shop') || normAnswer.includes('recepcion')) &&
      (normAnswer.includes('republica') || normAnswer.includes('plaza de las americas') || normAnswer.includes('la colonia'));
    expect(
      pointsToGymStore,
      'Injected FAQ answer must direct user to the physical store inside La Colonia gym at Av. República / Plaza de las Américas'
    ).toBe(true);
  });
});

describe('SPEC-P3-05: Adversarial Perimeter (Banned Words, Tone, Slogan, Phones, Safety)', () => {
  it('rejects all banned words and phrases across all 16 files (R-C3, AC-02)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      const files = [
        { name: `${slug}.md`, raw: page.raw },
        { name: `${slug}.yaml`, raw: faq.raw },
      ];

      for (const { name, raw } of files) {
        const lowerRaw = raw.toLowerCase();
        for (const banned of BANNED_VOCABULARY_SUBSTRINGS) {
          const lowerBanned = banned.toLowerCase();
          expect(
            lowerRaw.includes(lowerBanned),
            `Banned word/phrase "${banned}" found in ${name}`
          ).toBe(false);
        }
      }
    }
  });

  it('rejects standalone voseo and banned words across all 16 files (R-C1, R-C3)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      const files = [
        { name: `${slug}.md`, raw: page.raw },
        { name: `${slug}.yaml`, raw: faq.raw },
      ];

      for (const { name, raw } of files) {
        for (const regex of BANNED_STANDALONE_REGEXES) {
          expect(
            regex.test(raw),
            `Banned standalone pattern ${regex} matched in ${name}`
          ).toBe(false);
        }
      }
    }
  });

  it('rejects forbidden legacy phone numbers across all 16 files (OD-03, AC-10)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      const files = [
        { name: `${slug}.md`, raw: page.raw },
        { name: `${slug}.yaml`, raw: faq.raw },
      ];

      for (const { name, raw } of files) {
        for (const phone of FORBIDDEN_LEGACY_PHONES) {
          expect(
            raw.includes(phone),
            `Forbidden legacy phone "${phone}" found in ${name}`
          ).toBe(false);
        }
      }
    }
  });

  it('enforces cliché cap: "desafiar la gravedad" appears at most once across all 16 files combined (R-C7)', () => {
    let totalCount = 0;

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      if (page.exists) {
        const matches = normalizeText(page.raw).match(/desafiar la gravedad/g) || [];
        totalCount += matches.length;
      }
      if (faq.exists) {
        const matches = normalizeText(faq.raw).match(/desafiar la gravedad/g) || [];
        totalCount += matches.length;
      }
    }

    expect(
      totalCount,
      `"desafiar la gravedad" cliché must appear at most once across all 16 files combined (found ${totalCount})`
    ).toBeLessThanOrEqual(1);
  });

  it('enforces exclamation mark discipline: max 1 "!" per section in .md and per FAQ answer (R-C6)', () => {
    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      if (page.exists && page.frontmatter) {
        const frontmatterExclamations = (JSON.stringify(page.frontmatter).match(/!/g) || []).length;
        expect(
          frontmatterExclamations,
          `Too many exclamation marks in ${slug}.md frontmatter`
        ).toBeLessThanOrEqual(1);

        const sections = page.body.split(/^##\s+/m);
        for (let i = 0; i < sections.length; i += 1) {
          const section = sections[i];
          const count = (section.match(/!/g) || []).length;
          expect(
            count,
            `Too many exclamation marks in ${slug}.md body section ${i} (max 1 allowed, got ${count})`
          ).toBeLessThanOrEqual(1);
        }
      }

      if (faq.exists && faq.data && Array.isArray(faq.data.items)) {
        for (const item of faq.data.items) {
          const count = (item.a.match(/!/g) || []).length;
          expect(
            count,
            `Too many exclamation marks in ${slug}.yaml item "${item.id}" (max 1 allowed, got ${count})`
          ).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('enforces pending fact disclosure ("pendiente de confirmación") whenever pending figures are mentioned (R-D7)', () => {
    const pendingFigures = ['$90', '$110', '$25', '08:00'];

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      if (page.exists) {
        const bodyText = page.body;
        for (const figure of pendingFigures) {
          if (bodyText.includes(figure)) {
            const norm = normalizeText(bodyText);
            expect(
              norm.includes('pendiente de confirmacion'),
              `Page ${slug}.md mentions pending figure "${figure}" but omits disclosure "pendiente de confirmación"`
            ).toBe(true);
          }
        }
      }

      if (faq.exists && faq.data && Array.isArray(faq.data.items)) {
        for (const item of faq.data.items) {
          for (const figure of pendingFigures) {
            if (item.a.includes(figure)) {
              const norm = normalizeText(item.a);
              expect(
                norm.includes('pendiente de confirmacion'),
                `FAQ answer in ${slug}.yaml item "${item.id}" mentions pending figure "${figure}" but omits "pendiente de confirmación"`
              ).toBe(true);
            }
          }
        }
      }
    }
  });

  it('enforces concrete safety mentions (Petzl, instructores, protocolos) in cursos.md, espacios.md, muro-movil.md (R-C4)', () => {
    const safetyPages: PageSlug[] = ['cursos', 'espacios', 'muro-movil'];

    for (const slug of safetyPages) {
      const page = loadPageFile(slug);
      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      if (!page.exists) return;

      const norm = normalizeText(page.raw);
      const mentionsPetzl = norm.includes('petzl');
      const mentionsInstructores = norm.includes('instructor') || norm.includes('instructores');
      const mentionsProtocolos = norm.includes('protocolo') || norm.includes('seguridad');

      expect(
        mentionsPetzl || mentionsInstructores || mentionsProtocolos,
        `Page ${slug}.md must describe concrete safety measures (Petzl, instructores, protocolos)`
      ).toBe(true);
    }
  });

  it('rejects long ALL-CAPS words outside allowed acronyms and official slogan (R-C6)', () => {
    const allowedCaps = new Set(['VIVE', 'RESPIRA', 'ESCALA', 'REPITE', 'PETZL', 'CIE', 'USD', 'FAQ', 'HTML', 'JSON', 'YAML', 'WCAG']);

    for (const slug of ALL_SLUGS) {
      const page = loadPageFile(slug);
      const faq = loadFaqFile(slug);

      expect(page.exists, `Page file does not exist: ${page.path}`).toBe(true);
      expect(faq.exists, `FAQ file does not exist: ${faq.path}`).toBe(true);

      const files = [
        { name: `${slug}.md`, text: page.raw },
        { name: `${slug}.yaml`, text: faq.raw },
      ];

      for (const { name, text } of files) {
        const matches = text.match(/\b[A-ZÁÉÍÓÚÑ]{5,}\b/g) || [];
        for (const word of matches) {
          expect(
            allowedCaps.has(word),
            `Unapproved ALL-CAPS word "${word}" found in ${name}`
          ).toBe(true);
        }
      }
    }
  });
});
