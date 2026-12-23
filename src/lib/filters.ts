import type {
  AppliedFilter,
  ArrayFilterKey,
  Car,
  FilterGroup,
  FilterKey,
  Filters,
  FilterValue,
} from './types';

export const EMPTY_FILTERS: Filters = {
  brand: [],
  range: '',
  budget: '',
  seats: [],
  bodyType: [],
  fuelType: '',
};

export const FILTER_KEYS = Object.keys(EMPTY_FILTERS) as FilterKey[];

const opts = (...values: string[]) => values.map((value) => ({ label: value, value }));

/** The sidebar filters, in display order. Hard-coded, as in the original. */
export const FILTER_GROUPS: FilterGroup[] = [
  {
    key: 'bodyType',
    label: 'Body Type',
    input: 'checkbox',
    options: opts('Sedan', 'Hatchback', 'Coupe', 'Crossover', 'Minivan', 'SUV', 'Truck'),
  },
  {
    key: 'fuelType',
    label: 'Fuel Type',
    input: 'radio',
    options: [
      { label: 'All Electric', value: 'Electric Vehicle' },
      { label: 'Plug-in Hybrid', value: 'Plug-in Hybrid' },
    ],
  },
  {
    key: 'seats',
    label: 'Seats',
    input: 'checkbox',
    options: [
      { label: '2 Seats', value: 2 },
      { label: '4 Seats', value: 4 },
      { label: '5 Seats', value: 5 },
      { label: '6+ Seats', value: 6 },
    ],
  },
  {
    key: 'range',
    label: 'Commute (one way)',
    input: 'radio',
    options: ['25', '50', '100', '200'].map((miles) => ({
      label: `< ${miles} mi. commute`,
      value: miles,
    })),
  },
  {
    key: 'budget',
    label: 'Budget',
    input: 'radio',
    options: [
      { label: '< $35,000 (Economy)', value: '0 - 34999' },
      { label: '$35,000 - $50,000', value: '35000 - 50000' },
      { label: '> $50,000 (Luxury)', value: '50001 - Infinity' },
    ],
  },
  {
    key: 'brand',
    label: 'Brand',
    input: 'checkbox',
    options: [
      ...opts('Audi', 'BMW', 'Cadillac', 'Chevrolet', 'Chrysler', 'Fiat', 'Ford', 'Honda'),
      ...opts('Hyundai', 'Jaguar', 'Karma', 'Kia'),
      { label: 'MINI', value: 'Mini' },
      ...opts('Mercedes', 'Mitsubishi', 'Nissan', 'Porsche', 'Smart', 'Subaru', 'Tesla'),
      ...opts('Toyota', 'Volkswagen', 'Volvo'),
    ],
  },
];

export const filterGroup = (key: FilterKey) => FILTER_GROUPS.find((g) => g.key === key)!;

export function isArrayFilter(key: FilterKey): key is ArrayFilterKey {
  return Array.isArray(EMPTY_FILTERS[key]);
}

export function isBlank(value: Filters[FilterKey]): boolean {
  return Array.isArray(value) ? value.length === 0 : value === '';
}

export function hasFilters(filters: Filters): boolean {
  return FILTER_KEYS.some((key) => !isBlank(filters[key]));
}

/** Does the car match one filter value? */
export function matchesValue(car: Car, key: FilterKey, value: FilterValue): boolean {
  switch (key) {
    case 'seats':
      return value === 6 ? car.seats >= 6 : car.seats === value;
    case 'range':
      // The total range has to cover the commute both ways
      return car.totalRange >= Number(value) * 2;
    case 'budget': {
      const [min, max] = String(value).split(' - ').map(Number);
      return car.price >= (min ?? 0) && car.price <= (max ?? Infinity);
    }
    default:
      return car[key] === value;
  }
}

/** Does the car match a whole filter? Several values of one filter are OR'ed. */
export function matchesFilter<K extends FilterKey>(car: Car, key: K, value: Filters[K]): boolean {
  if (isBlank(value)) return true;
  const values: FilterValue[] = Array.isArray(value) ? value : [value];
  return values.some((v) => matchesValue(car, key, v));
}

/** Cars matching every active filter (different filters are AND'ed). */
export function filterCars(cars: Car[], filters: Filters, skip?: FilterKey): Car[] {
  return cars.filter((car) =>
    FILTER_KEYS.every((key) => key === skip || matchesFilter(car, key, filters[key])),
  );
}

/** The active filter values as labelled pills, in filter-key order. */
export function appliedFilters(filters: Filters): AppliedFilter[] {
  return FILTER_KEYS.flatMap((key) => {
    const value = filters[key];
    const values: FilterValue[] = Array.isArray(value) ? value : value === '' ? [] : [value];
    return values.flatMap((v) => {
      const option = filterGroup(key).options.find((o) => o.value === v);
      // Values with no matching option (e.g. from a hand-edited URL) get no pill
      return option ? [{ key, value: v, label: option.label }] : [];
    });
  });
}

/** Turn one checkbox value on or off. */
export function toggleValue(filters: Filters, key: ArrayFilterKey, value: FilterValue): Filters {
  const current = filters[key] as FilterValue[];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return { ...filters, [key]: next };
}

/** Remove one applied value; single-value filters go back to blank. */
export function removeValue(filters: Filters, key: FilterKey, value: FilterValue): Filters {
  if (!isArrayFilter(key)) return { ...filters, [key]: '' };
  return { ...filters, [key]: (filters[key] as FilterValue[]).filter((v) => v !== value) };
}

/** Same filters, ignoring the order values were picked in. */
export function sameFilters(a: Filters, b: Filters): boolean {
  return FILTER_KEYS.every((key) => {
    const x = a[key];
    const y = b[key];
    if (Array.isArray(x) && Array.isArray(y)) {
      const sorted = (v: FilterValue[]) => v.map(String).sort().join('\u0000');
      return x.length === y.length && sorted(x) === sorted(y);
    }
    return x === y;
  });
}

/**
 * Make loose data (a URL, sessionStorage, an older saved format) into valid Filters:
 * known keys only, the right types, and range 0 treated as blank.
 */
export function toFilters(input: unknown): Filters {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;
  const strings = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
  const scalar = (v: unknown) =>
    v === undefined || v === null || v === 0 || v === '0' ? '' : String(v);
  return {
    brand: strings(source.brand),
    range: scalar(source.range),
    budget: scalar(source.budget),
    seats: Array.isArray(source.seats)
      ? source.seats.map(Number).filter((n) => Number.isInteger(n))
      : [],
    bodyType: strings(source.bodyType),
    fuelType: scalar(source.fuelType),
  };
}
