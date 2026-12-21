import { EMPTY_FILTERS } from './filters';
import type { Filters } from './types';

export type Persona = {
  label: string;
  /** Modifier for the `showroom__group--*` class. */
  group: string;
  filters: Filters;
};

/** Preset filter combinations shown above the list. */
export const PERSONAS: Persona[] = [
  {
    label: 'Budget Conscious',
    group: 'budget',
    filters: { ...EMPTY_FILTERS, budget: '0 - 34999' },
  },
  {
    label: 'Luxe & Lavish',
    group: 'lux',
    filters: {
      ...EMPTY_FILTERS,
      brand: ['Tesla', 'Audi', 'Porsche', 'Mercedes', 'BMW', 'Cadillac'],
      budget: '50001 - Infinity',
    },
  },
  {
    label: 'Safety First',
    group: 'family',
    filters: {
      ...EMPTY_FILTERS,
      seats: [5, 6],
      bodyType: ['Sedan', 'Hatchback', 'Crossover', 'SUV', 'Minivan'],
    },
  },
  {
    label: 'Green Commute',
    group: 'commute',
    filters: { ...EMPTY_FILTERS, fuelType: 'Electric Vehicle' },
  },
];
