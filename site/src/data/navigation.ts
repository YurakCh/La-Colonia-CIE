import type { RoutePath } from '../content.config';

export interface NavLink {
  href: RoutePath;
  label: string;
}

export interface NavGroup {
  id: 'escalar';
  label: 'Escalar';
  children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export const HEADER_NAV: [NavGroup, NavLink, NavLink] = [
  {
    id: 'escalar',
    label: 'Escalar',
    children: [
      { href: '/cursos', label: 'Cursos' },
      { href: '/planes', label: 'Planes' },
      { href: '/espacios', label: 'Espacios' },
      { href: '/tienda-escalada-quito', label: 'Tienda de escalada' },
    ],
  },
  { href: '/danza-aerea', label: 'Danza Aérea' },
  { href: '/muro-movil', label: 'Muro Móvil' },
];

export const HEADER_CTA: NavLink = {
  href: '/contacto',
  label: 'Contacto',
};

export const FOOTER_SITEMAP: NavLink[] = [
  { href: '/', label: 'Inicio' },
  { href: '/cursos', label: 'Cursos' },
  { href: '/planes', label: 'Planes' },
  { href: '/espacios', label: 'Espacios' },
  { href: '/tienda-escalada-quito', label: 'Tienda de escalada' },
  { href: '/danza-aerea', label: 'Danza Aérea' },
  { href: '/muro-movil', label: 'Muro Móvil' },
  { href: '/contacto', label: 'Contacto' },
];
