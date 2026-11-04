import { defineCollection } from 'astro/content/config';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const ROUTE_ENUM = [
  '/',
  '/cursos',
  '/espacios',
  '/planes',
  '/danza-aerea',
  '/muro-movil',
  '/tienda-escalada-quito',
  '/contacto',
] as const;

export type RoutePath = (typeof ROUTE_ENUM)[number];

export const pageFrontmatterSchema = z.object({
  route: z.enum(ROUTE_ENUM),
  title: z.string().min(10).max(60),
  description: z.string().min(120).max(160),
  h1: z.string().min(5),
  ogImage: z.string().min(1),
  factBlock: z.string().min(20),
});

export const faqItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  q: z.string().min(5),
  a: z.string().min(20),
  requires: z.array(z.string().min(1)).optional(),
});

export const faqCollectionSchema = z.object({
  route: z.enum(ROUTE_ENUM),
  headingId: z.string().min(1).default('faq-title'),
  items: z.array(faqItemSchema).min(1),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: pageFrontmatterSchema,
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/faq' }),
  schema: faqCollectionSchema,
});

export const collections = { pages, faq };
