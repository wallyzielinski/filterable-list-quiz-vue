import { defineConfig } from 'vitest/config';

// Unit tests for the pure logic in src/lib and src/state. They run in Node: no browser,
// no React rendering. Browser behavior is covered by the Playwright suite in tests/e2e.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
