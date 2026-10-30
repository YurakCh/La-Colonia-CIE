import type { Business, Fact, FactStatus, MissingFactEntry, MissingFactsReport } from '../data/types';

const FORBIDDEN_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);

function isFactStatus(val: unknown): val is FactStatus {
  return val === 'confirmed' || val === 'pending' || val === 'unknown';
}

function isFactObject(candidate: unknown): candidate is Fact<unknown> {
  if (typeof candidate !== 'object' || candidate === null || Array.isArray(candidate)) {
    return false;
  }
  const record = candidate as Record<string, unknown>;
  return isFactStatus(record.status);
}

export function isRenderable<T>(
  f: Fact<T> | undefined | null
): f is Fact<T> & { value: T } {
  if (!f || typeof f !== 'object') {
    return false;
  }
  if (f.status !== 'confirmed' && f.status !== 'pending') {
    return false;
  }
  return f.value !== undefined && f.value !== null;
}

export function isSchemaEligible<T>(
  f: Fact<T> | undefined | null
): f is Fact<T> & { value: T; status: 'confirmed' } {
  if (!f || typeof f !== 'object') {
    return false;
  }
  if (f.status !== 'confirmed') {
    return false;
  }
  return f.value !== undefined && f.value !== null;
}

export function allRenderable(
  ...facts: Array<Fact<unknown> | undefined | null>
): boolean {
  if (facts.length === 0) {
    return false;
  }
  return facts.every((f) => isRenderable(f));
}

export function getFactByPath(
  b: Business,
  dotPath: string
): Fact<unknown> | undefined {
  if (typeof dotPath !== 'string' || dotPath.trim().length === 0) {
    return undefined;
  }

  const segments = dotPath.trim().split('.');
  for (const segment of segments) {
    if (segment.length === 0 || FORBIDDEN_SEGMENTS.has(segment)) {
      return undefined;
    }
  }

  let current: unknown = b;

  for (const segment of segments) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    if (isFactObject(current)) {
      return undefined;
    }

    if (Array.isArray(current)) {
      const matchedById = current.find(
        (item: unknown) =>
          typeof item === 'object' &&
          item !== null &&
          (item as Record<string, unknown>).id === segment
      );

      if (matchedById !== undefined) {
        current = matchedById;
      } else if (/^\d+$/.test(segment)) {
        const index = Number(segment);
        if (index >= 0 && index < current.length) {
          current = current[index];
        } else {
          return undefined;
        }
      } else {
        return undefined;
      }
    } else {
      if (!Object.prototype.hasOwnProperty.call(current, segment)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }

  return isFactObject(current) ? current : undefined;
}

export function buildMissingFactsReport(b: Business): MissingFactsReport {
  const entries: MissingFactEntry[] = [];

  function collect(node: unknown, pathPrefix: string): void {
    if (node === null || node === undefined || typeof node !== 'object') {
      return;
    }

    if (isFactObject(node)) {
      if (node.status === 'pending' || node.status === 'unknown') {
        const entry: MissingFactEntry = {
          path: pathPrefix,
          status: node.status,
        };
        if (node.source !== undefined) {
          entry.source = node.source;
        }
        entries.push(entry);
      }
      return;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        const item: unknown = node[i];
        let segment = String(i);
        if (
          typeof item === 'object' &&
          item !== null &&
          typeof (item as Record<string, unknown>).id === 'string'
        ) {
          segment = (item as Record<string, string>).id;
        }
        const nextPath = pathPrefix.length > 0 ? `${pathPrefix}.${segment}` : segment;
        collect(item, nextPath);
      }
      return;
    }

    const record = node as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (FORBIDDEN_SEGMENTS.has(key)) {
        continue;
      }
      const nextPath = pathPrefix.length > 0 ? `${pathPrefix}.${key}` : key;
      collect(record[key], nextPath);
    }
  }

  collect(b, '');

  entries.sort((a, bEntry) => (a.path < bEntry.path ? -1 : a.path > bEntry.path ? 1 : 0));

  const unknownPaths = entries
    .filter((entry) => entry.status === 'unknown')
    .map((entry) => entry.path)
    .sort();

  const pendingPaths = entries
    .filter((entry) => entry.status === 'pending')
    .map((entry) => entry.path)
    .sort();

  return {
    generatedFrom: 'src/data/business.ts',
    unknownPaths,
    pendingPaths,
    entries,
  };
}
