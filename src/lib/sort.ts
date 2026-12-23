import type { Car, SortKey } from './types';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: 'A - Z' },
  { value: 'price-asc', label: 'Lowest Price' },
  { value: 'price-desc', label: 'Highest Price' },
  { value: 'range-electric', label: 'Highest Electric Range' },
  { value: 'range-total', label: 'Highest Total Range' },
  { value: 'seat-desc', label: 'Most Seats' },
];

export function isSortKey(value: unknown): value is SortKey {
  return SORT_OPTIONS.some((o) => o.value === value);
}

type NumericKey = 'price' | 'seats' | 'electricRange' | 'totalRange';

const byName = (a: Car, b: Car) =>
  a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true });
const ascending = (key: NumericKey) => (a: Car, b: Car) => a[key] - b[key] || byName(a, b);
const descending = (key: NumericKey) => (a: Car, b: Car) => b[key] - a[key] || byName(a, b);

const COMPARE: Record<SortKey, (a: Car, b: Car) => number> = {
  default: byName,
  'price-asc': ascending('price'),
  'price-desc': descending('price'),
  'range-electric': descending('electricRange'),
  'range-total': descending('totalRange'),
  'seat-desc': descending('seats'),
};

/** A sorted copy; ties fall back to the name (A to Z). */
export function sortCars(cars: Car[], sort: SortKey): Car[] {
  return [...cars].sort(COMPARE[sort]);
}
