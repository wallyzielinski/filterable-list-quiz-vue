import { EMPTY_FILTERS, FILTER_KEYS, isBlank } from './filters';
import { isSortKey } from './sort';
import type { Filters, SortKey } from './types';

export type UrlState = { filters: Filters; sort: SortKey; showExplorer: boolean };

/**
 * Read the state from a hash such as `#brand=Tesla,Hyundai&seats=5&showroomSort=price-desc`.
 * This is the Vue app's format, so links shared from it keep working.
 */
export function parseHash(hash: string): UrlState {
  const params = new Map<string, string>();
  for (const pair of hash.replace(/^#/, '').split('&')) {
    if (!pair) continue;
    const [key = '', raw = ''] = pair.split('=');
    try {
      params.set(key, decodeURIComponent(raw));
    } catch {
      // Malformed escape sequence: ignore this parameter
    }
  }

  const list = (key: string) => (params.get(key) ? params.get(key)!.split(',') : []);
  const sort = params.get('showroomSort');

  return {
    filters: {
      brand: list('brand'),
      range: params.get('range') ?? '',
      budget: params.get('budget') ?? '',
      seats: list('seats')
        .map((s) => parseInt(s, 10))
        .filter((n) => !Number.isNaN(n)),
      bodyType: list('bodyType'),
      fuelType: params.get('fuelType') ?? '',
    },
    sort: isSortKey(sort) ? sort : 'default',
    showExplorer: Boolean(params.get('showExplorer')),
  };
}

/** The hash for a state, or '' when nothing is set. */
export function buildHash({ filters, sort, showExplorer }: UrlState): string {
  const params: [string, string][] = [];
  for (const key of FILTER_KEYS) {
    if (!isBlank(filters[key])) params.push([key, String(filters[key])]);
  }
  if (sort !== 'default') params.push(['showroomSort', sort]);
  if (showExplorer) params.push(['showExplorer', 'true']);

  if (params.length === 0) return '';
  return (
    '#' + params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
  );
}

export const EMPTY_URL_STATE: UrlState = {
  filters: EMPTY_FILTERS,
  sort: 'default',
  showExplorer: false,
};
