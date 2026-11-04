import { ROUTE_ENUM } from '../content.config';

export type RoutePath = (typeof ROUTE_ENUM)[number];

export interface InternalLink {
  to: RoutePath;
  anchor: string;
  context: string;
}

export const INTERNAL_LINKS: Record<RoutePath, InternalLink[]> = {
  '/': [
    {
      to: '/cursos',
      anchor: 'cursos de escalada para niños y adultos',
      context: 'Conoce los programas formativos mensuales y vacacionales en Quito.',
    },
    {
      to: '/planes',
      anchor: 'pases diarios y planes de escalada',
      context: 'Revisa las opciones para escalar por el día o en tu primera visita.',
    },
    {
      to: '/espacios',
      anchor: 'muro de cuerda, autoaseguro y zona de boulder',
      context: 'Explora las áreas de entrenamiento y rutas de escalada del gimnasio.',
    },
    {
      to: '/contacto',
      anchor: 'ubicación frente a Plaza de las Américas y horarios',
      context: 'Encuentra cómo llegar a La Colonia en Quito y nuestros canales de atención.',
    },
    {
      to: '/danza-aerea',
      anchor: 'clases de danza aérea en telas y lira',
      context: 'Descubre nuestra escuela de acrobacia en telas y lira en La Colonia.',
    },
  ],
  '/cursos': [
    {
      to: '/planes',
      anchor: 'pases diarios y promociones del gimnasio',
      context: 'Complementa tus clases con pases libres y promociones semanales.',
    },
    {
      to: '/espacios',
      anchor: 'instalaciones de muro de cuerda y boulder',
      context: 'Conoce los muros donde practicarás durante tus clases de escalada.',
    },
    {
      to: '/contacto',
      anchor: 'ubicación y contacto directo en Quito',
      context: 'Visítanos frente a Plaza de las Américas para agendar tu clase.',
    },
  ],
  '/espacios': [
    {
      to: '/planes',
      anchor: 'pase diario para usar todas las zonas',
      context: 'Consulta las modalidades de acceso libre al muro de cuerda y boulder.',
    },
    {
      to: '/muro-movil',
      anchor: 'alquiler de muro móvil para eventos',
      context: 'Lleva la escalada a ferias, colegios y activaciones corporativas.',
    },
    {
      to: '/tienda-escalada-quito',
      anchor: 'tienda de escalada en Quito: pies de gato, magnesio y arneses',
      context: 'Equípate en nuestra tienda de escalada dentro del gimnasio en Quito.',
    },
    {
      to: '/cursos',
      anchor: 'escuela de escalada para niños y adultos',
      context: 'Aprende técnica y progresión segura con nuestros instructores.',
    },
  ],
  '/planes': [
    {
      to: '/cursos',
      anchor: 'cursos mensuales de escalada con instructor',
      context: 'Si buscas formación guiada y salidas a roca natural, revisa nuestros cursos.',
    },
    {
      to: '/contacto',
      anchor: 'dirección en Av. República y horarios de atención',
      context: 'Revisa cómo llegar al gimnasio antes de tu visita.',
    },
    {
      to: '/espacios',
      anchor: 'zonas de boulder, cuerda y entrenamiento',
      context: 'Mira todas las áreas incluidas en tu visita a La Colonia.',
    },
  ],
  '/danza-aerea': [
    {
      to: '/planes',
      anchor: 'planes y pases del centro integral',
      context: 'Combina tu entrenamiento de danza aérea con nuestras zonas de escalada.',
    },
    {
      to: '/contacto',
      anchor: 'ubicación del centro y contacto para clases de prueba',
      context: 'Escríbenos o visítanos frente a Plaza de las Américas en Quito.',
    },
  ],
  '/muro-movil': [
    {
      to: '/espacios',
      anchor: 'instalaciones fijas de escalada en Quito',
      context: 'Conoce también nuestra sede principal con muro de cuerda y boulder.',
    },
    {
      to: '/contacto',
      anchor: 'contacto directo para cotizaciones de eventos',
      context: 'Comunícate con nuestro equipo para coordinar logística y fechas.',
    },
  ],
  '/tienda-escalada-quito': [
    {
      to: '/espacios',
      anchor: 'muro de cuerda y boulder para probar tu equipo',
      context: 'Estrena tus pies de gato y magnesio directamente en nuestras rutas.',
    },
    {
      to: '/cursos',
      anchor: 'cursos de escalada con equipo Petzl incluido',
      context: 'Si recién empiezas, nuestros cursos incluyen todo el equipo necesario.',
    },
    {
      to: '/contacto',
      anchor: 'dirección de la tienda en Av. República',
      context: 'Visítanos frente a Plaza de las Américas para probarte tallas en tienda.',
    },
  ],
  '/contacto': [
    {
      to: '/planes',
      anchor: 'opciones para tu primera visita y pase diario',
      context: 'Revisa cómo funciona el acceso por el día antes de venir al muro.',
    },
    {
      to: '/cursos',
      anchor: 'cursos formativos para niños, jóvenes y adultos',
      context: 'Conoce los programas mensuales con salidas a roca natural.',
    },
  ],
};
