export const CARS_API_URL = 'https://6b2c101c834721165eb5ab50.mockapi.io/cars';

/**
 * Shortest time the loading skeleton stays up, even when the data is already cached,
 * so the load feels deliberate. Set VITE_LOADING_DELAY_MS at build time to change it
 * (the end-to-end tests build with 0).
 */
export const LOADING_DELAY_MS = Number(import.meta.env.VITE_LOADING_DELAY_MS ?? 800);

/** Cars shown per "page" before Load More. */
export const PAGE_SIZE = 30;

export const MAX_COMPARED = 3;

/** sessionStorage keys, shared with the Vue app. */
export const STORAGE_KEYS = {
  cars: 'list-data',
  explorerResults: 'ev-explorer-results',
} as const;
