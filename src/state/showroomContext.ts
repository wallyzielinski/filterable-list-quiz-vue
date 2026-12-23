import { createContext, use } from 'react';
import type { CarsState } from '../hooks/useCars';
import type { AppliedFilter, Car, Filters } from '../lib/types';
import type { ShowroomAction, ShowroomState } from './showroom';

export type ShowroomContextValue = {
  state: ShowroomState;
  dispatch: (action: ShowroomAction) => void;
  data: CarsState;
  /** Every car, sorted by the current sort. Empty until the data is ready. */
  sorted: Car[];
  /** The filtered, sorted list. */
  results: Car[];
  applied: AppliedFilter[];
  /** Whether a persona's filters (or the Explorer's) match the current ones exactly. */
  isActive: (filters: Filters | null) => boolean;
};

export const ShowroomContext = createContext<ShowroomContextValue | null>(null);

export function useShowroom() {
  const context = use(ShowroomContext);
  if (!context) throw new Error('useShowroom must be used inside <ShowroomProvider>');
  return context;
}
