/** One vehicle, as the cars API returns it. */
export type Car = {
  id: number;
  brand: string;
  name: string;
  url: string;
  image: string;
  dealAvailable: boolean;
  fuelType: string;
  electricRange: number;
  totalRange: number;
  annualGasSavings: number;
  price: number;
  federalIncentivesValue: number;
  stateRebateValue: number;
  fuelCost: number;
  maintenanceValue: number;
  acceleration: number | null;
  co2EmissionsGasEquivalent: number | null;
  carbonFootprint: number | null;
  seats: number;
  bodyType: string;
};

/**
 * The active filters. An empty array or '' means "no filter".
 * Key order matters: it is the order of the pills and of the URL hash.
 */
export type Filters = {
  brand: string[];
  /** One-way commute in miles, e.g. '50'. The car's total range must cover the round trip. */
  range: string;
  /** Price band "min - max", e.g. '0 - 34999' or '50001 - Infinity'. */
  budget: string;
  /** 6 means "6 or more". */
  seats: number[];
  bodyType: string[];
  fuelType: string;
};

export type FilterKey = keyof Filters;
export type ArrayFilterKey = {
  [K in FilterKey]: Filters[K] extends unknown[] ? K : never;
}[FilterKey];
export type ScalarFilterKey = Exclude<FilterKey, ArrayFilterKey>;

export type FilterValue = string | number;

export type FilterOption = { label: string; value: FilterValue };

export type FilterGroup = {
  key: FilterKey;
  label: string;
  /** Checkboxes allow several values; radios one. */
  input: 'checkbox' | 'radio';
  options: FilterOption[];
};

/** An applied filter value, shown as a removable pill. */
export type AppliedFilter = { key: FilterKey; value: FilterValue; label: string };

export type SortKey =
  'default' | 'price-asc' | 'price-desc' | 'range-electric' | 'range-total' | 'seat-desc';
