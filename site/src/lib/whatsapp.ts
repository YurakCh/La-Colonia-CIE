import { business } from '../data/business';

export type WaContext =
  | 'general'
  | 'pase'
  | 'curso-ninos'
  | 'curso-adultos'
  | 'clase-prueba'
  | 'promo'
  | 'danza-aerea'
  | 'muro-movil'
  | 'store';

const CONTEXT_MESSAGES: Record<WaContext, string> = {
  general: 'Hola La Colonia, quiero información sobre el gimnasio de escalada en Quito.',
  pase: 'Hola La Colonia, quiero reservar un pase diario para escalar.',
  'curso-ninos':
    'Hola La Colonia, quiero información sobre el Curso Niños y Jóvenes de escalada.',
  'curso-adultos':
    'Hola La Colonia, quiero información sobre el Curso Adultos de escalada.',
  'clase-prueba': 'Hola La Colonia, quiero agendar una clase de prueba de escalada.',
  promo: 'Hola La Colonia, quiero consultar las promociones disponibles.',
  'danza-aerea': 'Hola La Colonia, quiero información sobre las clases de danza aérea.',
  'muro-movil': 'Hola La Colonia, quiero cotizar el muro móvil para un evento.',
  store:
    'Hola La Colonia, quiero consultar stock y talla en la tienda de escalada del gimnasio.',
};

export function buildWhatsAppLink(ctx: WaContext, detail?: string): string {
  const rawPhone = business.nap.whatsappE164.value ?? '+593999201024';
  const digitsOnly = rawPhone.replace(/\D/g, '');
  const baseMessage = CONTEXT_MESSAGES[ctx];
  const trimmedDetail = detail?.trim() ?? '';
  const fullMessage =
    trimmedDetail.length > 0 ? `${baseMessage} Detalle: ${trimmedDetail}` : baseMessage;

  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(fullMessage)}`;
}
