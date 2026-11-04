import type { ImageMetadata } from 'astro';
import type { RoutePath } from '../content.config';

export interface PhotoSlot {
  id: string;
  route: RoutePath;
  frame: 'rock-hero' | 'rock' | 'product-frame';
  aspectRatio: '4 / 5' | '4 / 3' | '1 / 1' | '16 / 9';
  placeholder: string;
  alt: string;
  src?: ImageMetadata;
  priority?: 'high';
  rotateDeg?: -2 | 1 | 2;
}

export const PHOTO_SLOTS: PhotoSlot[] = [
  {
    id: 'home-hero',
    route: '/',
    frame: 'rock-hero',
    aspectRatio: '4 / 3',
    placeholder: 'Foto de escaladora en el muro',
    alt: 'Escaladora en el muro de La Colonia en Quito',
    priority: 'high',
  },
  {
    id: 'danza-hero',
    route: '/danza-aerea',
    frame: 'rock-hero',
    aspectRatio: '4 / 5',
    rotateDeg: 1,
    placeholder: 'Foto de danza aérea',
    alt: 'Alumna de danza aérea en telas en La Colonia',
  },
  {
    id: 'espacios-boulder',
    route: '/espacios',
    frame: 'rock',
    aspectRatio: '4 / 3',
    placeholder: 'Foto boulder',
    alt: 'Zona de boulder de La Colonia',
  },
  {
    id: 'espacios-entrenamiento',
    route: '/espacios',
    frame: 'rock',
    aspectRatio: '4 / 3',
    rotateDeg: 2,
    placeholder: 'Foto entrenamiento',
    alt: 'Zona de entrenamiento físico para escaladores',
  },
  {
    id: 'espacios-comunidad',
    route: '/espacios',
    frame: 'rock',
    aspectRatio: '4 / 3',
    rotateDeg: -2,
    placeholder: 'Foto comunidad',
    alt: 'Comunidad de escaladores en La Colonia',
  },
  {
    id: 'muro-movil-hero',
    route: '/muro-movil',
    frame: 'rock-hero',
    aspectRatio: '4 / 3',
    placeholder: 'Foto del muro en un evento',
    alt: 'Muro móvil de escalada de La Colonia en un evento',
  },
  {
    id: 'tienda-hero',
    route: '/tienda-escalada-quito',
    frame: 'rock-hero',
    aspectRatio: '4 / 3',
    placeholder: 'Foto de la tienda',
    alt: 'Tienda de escalada dentro del gimnasio La Colonia en Quito',
  },
  {
    id: 'cursos-hero',
    route: '/cursos',
    frame: 'rock-hero',
    aspectRatio: '4 / 3',
    placeholder: 'Foto de clase de escalada con instructor',
    alt: 'Instructor guiando una clase de escalada en La Colonia',
  },
  {
    id: 'planes-hero',
    route: '/planes',
    frame: 'rock',
    aspectRatio: '4 / 3',
    placeholder: 'Foto de escalador en pase libre',
    alt: 'Escalador entrenando con pase diario en La Colonia',
  },
  {
    id: 'contacto-fachada',
    route: '/contacto',
    frame: 'rock',
    aspectRatio: '4 / 3',
    placeholder: 'Foto de la fachada y la entrada',
    alt: 'Fachada y entrada de La Colonia en Quito',
  },
  {
    id: 'tienda-categorias',
    route: '/tienda-escalada-quito',
    frame: 'product-frame',
    aspectRatio: '16 / 9',
    placeholder: 'Foto de pies de gato, arneses y magnesio en la tienda',
    alt: 'Pies de gato, arneses y magnesio en la tienda de La Colonia',
  },
];

export type PhotoSlotId =
  | 'home-hero'
  | 'danza-hero'
  | 'espacios-boulder'
  | 'espacios-entrenamiento'
  | 'espacios-comunidad'
  | 'muro-movil-hero'
  | 'tienda-hero'
  | 'cursos-hero'
  | 'planes-hero'
  | 'contacto-fachada'
  | 'tienda-categorias';

export function getPhotoSlot(id: PhotoSlotId): PhotoSlot;
export function getPhotoSlot(id: string): PhotoSlot | undefined;
export function getPhotoSlot(id: string): PhotoSlot | undefined {
  return PHOTO_SLOTS.find((slot) => slot.id === id);
}

export function getPhotoSlotsForRoute(route: RoutePath): PhotoSlot[] {
  return PHOTO_SLOTS.filter((slot) => slot.route === route);
}
