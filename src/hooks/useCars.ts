import { useEffect, useState } from 'react';
import { CARS_API_URL, LOADING_DELAY_MS, STORAGE_KEYS } from '../config';
import type { Car } from '../lib/types';

export type CarsState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; cars: Car[] };

function readCache(): Car[] | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.cars) ?? 'null');
    return Array.isArray(cached) ? cached : null;
  } catch {
    return null;
  }
}

async function loadCars(signal: AbortSignal): Promise<Car[]> {
  const cached = readCache();
  if (cached) return cached;

  const response = await fetch(CARS_API_URL, { signal });
  if (!response.ok) throw new Error(`Cars API responded ${response.status}`);
  const cars: unknown = await response.json();
  if (!Array.isArray(cars)) throw new Error('Cars API returned an unexpected shape');

  // Keep the list for the session so reloads don't call the API again
  sessionStorage.setItem(STORAGE_KEYS.cars, JSON.stringify(cars));
  return cars as Car[];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The car list: from the session cache or the API, shown no sooner than LOADING_DELAY_MS. */
export function useCars(): CarsState {
  const [state, setState] = useState<CarsState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([loadCars(controller.signal), wait(LOADING_DELAY_MS)]).then(
      ([cars]) => {
        if (!controller.signal.aborted) setState({ status: 'ready', cars });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        console.error('Unable to load the vehicle list', error);
        setState({ status: 'error' });
      },
    );
    return () => controller.abort();
  }, []);

  return state;
}
