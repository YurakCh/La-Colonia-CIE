import type { Business } from './types';

export const business: Business = {
  nap: {
    legalName: {
      value: 'La Colonia Centro Integral de Escalada',
      status: 'confirmed',
      source: 'brand-rules.md',
    },
    shortName: {
      value: 'La Colonia CIE',
      status: 'confirmed',
      source: 'brand-rules.md',
    },
    streetAddress: {
      value: 'Av. República N35-231 y Francisco Hernández',
      status: 'confirmed',
      source: 'OD-04',
    },
    landmark: {
      value: 'frente a Plaza de las Américas',
      status: 'confirmed',
      source: 'OD-04',
    },
    locality: {
      value: 'Quito',
      status: 'confirmed',
      source: 'OD-04',
    },
    country: {
      value: 'EC',
      status: 'confirmed',
      source: 'OD-04',
    },
    phoneE164: {
      value: '+593999201024',
      status: 'confirmed',
      source: 'OD-03',
    },
    whatsappE164: {
      value: '+593999201024',
      status: 'confirmed',
      source: 'OD-03',
    },
    geo: {
      status: 'unknown',
    },
    instagram: {
      value: 'https://www.instagram.com/lacolonia.cie/',
      status: 'confirmed',
      source: 'OD-08 / SDD §4.1',
    },
    sameAs: {
      value: ['https://www.instagram.com/lacolonia.cie/'],
      status: 'confirmed',
      source: 'SDD §3.2',
    },
  },
  hours: {
    value: [
      { days: ['Mo', 'Tu', 'We', 'Th'], opens: '08:00', closes: '22:00' },
      { days: ['Fr'], opens: '08:00', closes: '21:00' },
      { days: ['Sa', 'Su'], opens: '09:00', closes: '18:00' },
    ],
    status: 'pending',
    source: 'OD-05',
  },
  features: {
    ropeWall: {
      value: true,
      status: 'confirmed',
      source: 'OD-06',
    },
    ropeWallHeightM: {
      status: 'unknown',
    },
    boulder: {
      value: true,
      status: 'confirmed',
      source: 'SDD §2.2',
    },
    autoBelay: {
      value: true,
      status: 'confirmed',
      source: 'OD-06',
    },
    trainingZone: {
      value: true,
      status: 'confirmed',
      source: 'SDD §2.2',
    },
    slackline: {
      status: 'unknown',
    },
    restaurant: {
      status: 'unknown',
    },
    outdoorWall: {
      status: 'unknown',
    },
  },
  dayPass: {
    price: {
      status: 'unknown',
    },
    includes: {
      status: 'unknown',
    },
  },
  firstVisit: {
    id: 'primera-vez',
    name: 'Tu primera vez',
    description: {
      status: 'unknown',
    },
    price: {
      status: 'unknown',
    },
    conditions: {
      status: 'unknown',
    },
  },
  courses: [
    {
      id: 'ninos',
      name: 'Curso Niños y Jóvenes',
      ageRange: {
        value: { min: 5, max: 15 },
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      classesPerMonth: {
        value: { min: 8, max: 12 },
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      price: {
        value: { amount: 90, currency: 'USD', unit: 'por mes' },
        status: 'pending',
        source: 'SDD §3.2 social media',
      },
      includes: {
        value: [
          'Equipo certificado Petzl (arnés, pies de gato y casco)',
          '1 salida a roca natural por cada 8 clases',
        ],
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      openAccess: {
        status: 'unknown',
      },
      outdoorRule: {
        value: '1 salida a roca natural por cada 8 clases',
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
    },
    {
      id: 'adultos',
      name: 'Curso Adultos',
      ageRange: {
        value: { min: 16 },
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      classesPerMonth: {
        value: { min: 8, max: 12 },
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      price: {
        value: { amount: 110, currency: 'USD', unit: 'por mes' },
        status: 'pending',
        source: 'SDD §3.2 social media',
      },
      includes: {
        value: [
          'Equipo certificado Petzl (arnés, pies de gato y casco)',
          'Salida a roca natural',
          'Acceso libre a las instalaciones durante el mes fuera del horario de clase',
        ],
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      openAccess: {
        value: true,
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
      outdoorRule: {
        value: 'Salida a roca natural incluida',
        status: 'confirmed',
        source: 'investigacion_colonia.md',
      },
    },
    {
      id: 'vacacional',
      name: 'Vacacional de Escalada',
      ageRange: {
        status: 'unknown',
      },
      classesPerMonth: {
        status: 'unknown',
      },
      price: {
        value: { amount: 25, currency: 'USD', unit: 'por persona' },
        status: 'pending',
        source: 'SDD §3.2 social media',
      },
      includes: {
        status: 'unknown',
      },
      openAccess: {
        status: 'unknown',
      },
      outdoorRule: {
        status: 'unknown',
      },
    },
  ],
  promos: [
    {
      id: 'lunes-2x1',
      name: 'Lunes 2x1',
      description: { status: 'unknown' },
      price: { status: 'unknown' },
      conditions: { status: 'unknown' },
    },
    {
      id: 'jueves-chicas',
      name: 'Jueves 2x1',
      description: { status: 'unknown' },
      price: { status: 'unknown' },
      conditions: { status: 'unknown' },
    },
    {
      id: 'viernes-escalada',
      name: 'Viernes de escalada',
      description: { status: 'unknown' },
      price: { status: 'unknown' },
      conditions: { status: 'unknown' },
    },
    {
      id: 'paquete-familiar',
      name: 'Paquete familiar',
      description: { status: 'unknown' },
      price: { status: 'unknown' },
      conditions: { status: 'unknown' },
    },
  ],
  annualPlans: [],
  aerial: {
    disciplines: {
      value: ['telas', 'lira'],
      status: 'confirmed',
      source: 'investigacion_colonia.md',
    },
    schedule: {
      status: 'unknown',
    },
    price: {
      status: 'unknown',
    },
    minAge: {
      status: 'unknown',
    },
    trialClass: {
      value: true,
      status: 'confirmed',
      source: 'SDD §2.1',
    },
  },
  mobileWall: {
    heightM: { status: 'unknown' },
    footprintM: { status: 'unknown' },
    lanes: { status: 'unknown' },
    peoplePerHour: { status: 'unknown' },
    includesInstructors: { status: 'unknown' },
    insurance: { status: 'unknown' },
    invoice: { status: 'unknown' },
    priceFrom: { status: 'unknown' },
  },
  store: {
    categories: {
      value: ['pies de gato', 'magnesio', 'arneses', 'cuerdas y mosquetones'],
      status: 'confirmed',
      source: 'OD-06 / SDD §3.5',
    },
    brands: {
      status: 'unknown',
    },
    sizeTrial: {
      status: 'unknown',
    },
    shipping: {
      status: 'unknown',
    },
  },
  gear: {
    brands: {
      status: 'unknown',
    },
    lastRenewal: {
      status: 'unknown',
    },
    inspectionFrequency: {
      status: 'unknown',
    },
  },
};
