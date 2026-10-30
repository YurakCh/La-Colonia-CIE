import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

export interface PhoneScanResult {
  deprecatedMatches: { file: string; line: number; term: string }[];
  officialPhoneFound: boolean;
  officialAddressFound: boolean;
}

export const DEPRECATED_PHONES: string[] = [
  '98 319 4361',
  '983194361',
  '98 471 9495',
  '984719495',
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

export function scanPhonesAndNap(distDir: string, srcDir: string): PhoneScanResult {
  const deprecatedMatches: { file: string; line: number; term: string }[] = [];
  const extensions = ['.astro', '.ts', '.css', '.md', '.yaml', '.html', '.txt'];

  const allFiles = [
    ...getFilesRecursively(srcDir, extensions),
    ...getFilesRecursively(distDir, extensions),
  ];

  for (const file of allFiles) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const phone of DEPRECATED_PHONES) {
        if (line.includes(phone)) {
          deprecatedMatches.push({
            file,
            line: i + 1,
            term: phone,
          });
        }
      }
    }
  }

  const htmlFiles = getFilesRecursively(distDir, ['.html']);
  let officialPhoneFound = false;
  let officialAddressFound = false;

  for (const file of htmlFiles) {
    const content = readFileSync(file, 'utf-8');
    if (content.includes('https://wa.me/593999201024') || content.includes('+593999201024')) {
      officialPhoneFound = true;
    }
    if (
      content.includes('Av. República N35-231 y Francisco Hernández') &&
      content.includes('Plaza de las Américas')
    ) {
      officialAddressFound = true;
    }
  }

  return {
    deprecatedMatches,
    officialPhoneFound,
    officialAddressFound,
  };
}
