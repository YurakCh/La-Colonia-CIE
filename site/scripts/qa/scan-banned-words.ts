import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

export interface BannedWordMatch {
  file: string;
  line: number;
  term: string;
  snippet: string;
}

export const BANNED_WORDS: string[] = [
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
  'líder indiscutible',
  'estándar mundial de oro',
  'premium',
  'experiencia única',
  'inolvidable',
  'tenés',
  'querés',
  'sumate',
  'escalá',
];

function getFilesRecursively(dir: string, extensions: string[]): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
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

export function scanBannedWords(targetDirs: string[]): BannedWordMatch[] {
  const matches: BannedWordMatch[] = [];
  const extensions = ['.astro', '.ts', '.css', '.md', '.yaml', '.html', '.txt'];

  for (const dir of targetDirs) {
    const files = getFilesRecursively(dir, extensions);
    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lowerLine = line.toLowerCase();

        for (const term of BANNED_WORDS) {
          if (lowerLine.includes(term.toLowerCase())) {
            matches.push({
              file,
              line: i + 1,
              term,
              snippet: line.trim(),
            });
          }
        }

        if (/\bpax\b/i.test(line)) {
          matches.push({
            file,
            line: i + 1,
            term: 'pax',
            snippet: line.trim(),
          });
        }
      }
    }
  }

  return matches;
}
