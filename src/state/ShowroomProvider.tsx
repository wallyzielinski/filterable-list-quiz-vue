import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../config';
import type { CarsState } from '../hooks/useCars';
import { appliedFilters, filterCars, hasFilters, sameFilters } from '../lib/filters';
import { sortCars } from '../lib/sort';
import { buildHash } from '../lib/urlState';
import { initShowroom, showroomReducer } from './showroom';
import { ShowroomContext, type ShowroomContextValue } from './showroomContext';

/** Holds the showroom state and the lists derived from it. */
export function ShowroomProvider({ data, children }: { data: CarsState; children: ReactNode }) {
  const [state, dispatch] = useReducer(showroomReducer, window.location.hash, initShowroom);
  const cars = data.status === 'ready' ? data.cars : null;

  const sorted = useMemo(() => (cars ? sortCars(cars, state.sort) : []), [cars, state.sort]);
  const results = useMemo(() => filterCars(sorted, state.filters), [sorted, state.filters]);
  const applied = useMemo(() => appliedFilters(state.filters), [state.filters]);

  // Keep the URL shareable. replaceState, so filter changes don't fill up the history.
  // `showExplorer` is left out: it only asks for the Explorer on load, once.
  const { filters, sort } = state;
  useEffect(() => {
    const { pathname, search } = window.location;
    const hash = buildHash({ filters, sort, showExplorer: false });
    window.history.replaceState(null, '', pathname + search + hash);
  }, [filters, sort]);

  // My Matches lasts for the session
  const { explorerResults } = state;
  useEffect(() => {
    if (explorerResults) {
      sessionStorage.setItem(STORAGE_KEYS.explorerResults, JSON.stringify(explorerResults));
    }
  }, [explorerResults]);

  const value = useMemo<ShowroomContextValue>(
    () => ({
      state,
      dispatch,
      data,
      sorted,
      results,
      applied,
      isActive: (persona) =>
        persona !== null && hasFilters(state.filters) && sameFilters(persona, state.filters),
    }),
    [state, data, sorted, results, applied],
  );

  return <ShowroomContext value={value}>{children}</ShowroomContext>;
}
