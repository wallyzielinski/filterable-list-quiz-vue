import { MAX_COMPARED, PAGE_SIZE, STORAGE_KEYS } from '../config';
import { EMPTY_FILTERS, isArrayFilter, removeValue, toFilters, toggleValue } from '../lib/filters';
import { parseHash } from '../lib/urlState';
import type { FilterKey, Filters, FilterValue, SortKey } from '../lib/types';

export type ShowroomState = {
  filters: Filters;
  sort: SortKey;
  /** How many cars of the filtered list are shown (Load More adds a page). */
  shown: number;
  /** Ids of the cars picked for comparison, at most MAX_COMPARED. Cleared when the filters change. */
  compared: number[];
  /** The finished EV Explorer's answers, behind the "My Matches" persona. */
  explorerResults: Filters | null;
  /** The EV Explorer dialog. `#showExplorer=true` opens it on load. */
  explorerOpen: boolean;
};

export type ShowroomAction =
  | { type: 'toggleFilter'; key: FilterKey; value: FilterValue }
  | { type: 'removeFilter'; key: FilterKey; value: FilterValue }
  | { type: 'setFilters'; filters: Filters }
  | { type: 'clearFilters' }
  | { type: 'setSort'; sort: SortKey }
  | { type: 'loadMore' }
  | { type: 'toggleCompare'; id: number }
  | { type: 'openExplorer' }
  | { type: 'closeExplorer' }
  | { type: 'explorerCompleted'; results: Filters }
  | { type: 'explorerApplied'; results: Filters };

/**
 * New filters start back at the first page and clear the comparison, so a pick can't
 * linger (and count toward the limit) after a filter hides it.
 */
const withFilters = (state: ShowroomState, filters: Filters): ShowroomState => ({
  ...state,
  filters,
  shown: PAGE_SIZE,
  compared: [],
});

export function showroomReducer(state: ShowroomState, action: ShowroomAction): ShowroomState {
  switch (action.type) {
    case 'toggleFilter': {
      const { key, value } = action;
      if (isArrayFilter(key)) return withFilters(state, toggleValue(state.filters, key, value));
      return withFilters(state, { ...state.filters, [key]: String(value) });
    }
    case 'removeFilter':
      return withFilters(state, removeValue(state.filters, action.key, action.value));
    case 'setFilters':
      return withFilters(state, action.filters);
    case 'clearFilters':
      return withFilters(state, EMPTY_FILTERS);
    case 'setSort':
      return { ...state, sort: action.sort, shown: PAGE_SIZE };
    case 'loadMore':
      return { ...state, shown: state.shown + PAGE_SIZE };
    case 'toggleCompare': {
      const { compared } = state;
      if (compared.includes(action.id)) {
        return { ...state, compared: compared.filter((id) => id !== action.id) };
      }
      if (compared.length >= MAX_COMPARED) return state;
      return { ...state, compared: [...compared, action.id] };
    }
    case 'openExplorer':
      return { ...state, explorerOpen: true };
    case 'closeExplorer':
      return { ...state, explorerOpen: false };
    case 'explorerCompleted':
      // A finished quiz replaces My Matches; an abandoned retake leaves them alone
      return { ...state, explorerResults: action.results };
    case 'explorerApplied':
      return {
        ...withFilters(state, action.results),
        explorerResults: action.results,
        explorerOpen: false,
      };
  }
}

function readExplorerResults(): Filters | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEYS.explorerResults);
    return saved ? toFilters(JSON.parse(saved)) : null;
  } catch {
    return null;
  }
}

/** Starting state: filters and sort from the URL hash, "My Matches" from the session. */
export function initShowroom(hash: string): ShowroomState {
  const fromUrl = parseHash(hash);
  return {
    filters: fromUrl.filters,
    sort: fromUrl.sort,
    shown: PAGE_SIZE,
    compared: [],
    explorerResults: readExplorerResults(),
    explorerOpen: fromUrl.showExplorer,
  };
}
