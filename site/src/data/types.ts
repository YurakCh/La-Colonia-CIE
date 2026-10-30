export type FactStatus = 'confirmed' | 'pending' | 'unknown';

export interface Fact<T> {
  value?: T;
  status: FactStatus;
  source?: string;
}

export type DayCode = 'Mo' | 'Tu' | 'We' | 'Th' | 'Fr' | 'Sa' | 'Su';

export interface OpeningSlot {
  days: DayCode[];
  opens: string;
  closes: string;
}

export interface Money {
  amount: number;
  currency: 'USD';
  unit?: 'por persona' | 'por mes' | 'por clase' | 'por evento';
}

export interface Nap {
  legalName: Fact<string>;
  shortName: Fact<string>;
  streetAddress: Fact<string>;
  landmark: Fact<string>;
  locality: Fact<'Quito'>;
  country: Fact<'EC'>;
  phoneE164: Fact<string>;
  whatsappE164: Fact<string>;
  geo: Fact<{ lat: number; lng: number }>;
  instagram: Fact<string>;
  sameAs: Fact<string[]>;
}

export interface Course {
  id: 'ninos' | 'adultos' | 'vacacional' | string;
  name: string;
  ageRange: Fact<{ min: number; max?: number }>;
  classesPerMonth: Fact<{ min: number; max: number }>;
  price: Fact<Money>;
  includes: Fact<string[]>;
  openAccess: Fact<boolean>;
  outdoorRule: Fact<string>;
}

export interface Offer {
  id: string;
  name: string;
  description: Fact<string>;
  price: Fact<Money>;
  validDays?: Fact<DayCode[]>;
  conditions: Fact<string>;
}

export interface AerialDance {
  disciplines: Fact<('telas' | 'lira')[]>;
  schedule: Fact<OpeningSlot[]>;
  price: Fact<Money>;
  minAge: Fact<number>;
  trialClass: Fact<boolean>;
}

export interface MobileWall {
  heightM: Fact<number>;
  footprintM: Fact<{ w: number; d: number }>;
  lanes: Fact<number>;
  peoplePerHour: Fact<number>;
  includesInstructors: Fact<boolean>;
  insurance: Fact<boolean>;
  invoice: Fact<boolean>;
  priceFrom: Fact<Money>;
}

export interface GearSafety {
  brands: Fact<string[]>;
  lastRenewal: Fact<string>;
  inspectionFrequency: Fact<string>;
}

export interface Business {
  nap: Nap;
  hours: Fact<OpeningSlot[]>;
  features: {
    ropeWall: Fact<boolean>;
    ropeWallHeightM: Fact<number>;
    boulder: Fact<boolean>;
    autoBelay: Fact<boolean>;
    trainingZone: Fact<boolean>;
    slackline: Fact<boolean>;
    restaurant: Fact<boolean>;
    outdoorWall: Fact<boolean>;
  };
  dayPass: {
    price: Fact<Money>;
    includes: Fact<string[]>;
  };
  firstVisit: Offer;
  courses: Course[];
  promos: Offer[];
  annualPlans: Offer[];
  aerial: AerialDance;
  mobileWall: MobileWall;
  store: {
    categories: Fact<string[]>;
    brands: Fact<string[]>;
    sizeTrial: Fact<boolean>;
    shipping: Fact<boolean>;
  };
  gear: GearSafety;
}

export interface MissingFactEntry {
  path: string;
  status: 'pending' | 'unknown';
  source?: string;
}

export interface MissingFactsReport {
  generatedFrom: 'src/data/business.ts';
  unknownPaths: string[];
  pendingPaths: string[];
  entries: MissingFactEntry[];
}
