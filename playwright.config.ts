import { defineConfig, devices } from '@playwright/test';

// Behavior suite for the showroom. It is the parity check for the Vue -> React port:
// the React app is done when this passes unchanged (apart from support/app.ts selectors).
//
// APP_TARGET picks the app under test:
//   react (default)  the Vite production build, via `vite preview`
//   legacy           the frozen Vue build in legacy/, served as static files
const PORT = 4173;
const target = process.env.APP_TARGET ?? 'react';
if (target !== 'legacy' && target !== 'react') {
  throw new Error(`APP_TARGET must be "legacy" or "react", got "${target}"`);
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: `chromium (${target})`,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 1000 } },
    },
  ],
  webServer:
    target === 'legacy'
      ? {
          command: `python3 -m http.server ${PORT} --directory legacy`,
          url: `http://localhost:${PORT}/index.html`,
          stderr: 'ignore', // python's per-request access log
          // Never reuse: a server already on this port may be the other target
          reuseExistingServer: false,
        }
      : {
          command: `yarn build && yarn preview --port ${PORT}`,
          // No minimum skeleton time: tests wait for the real content anyway
          env: { VITE_LOADING_DELAY_MS: '0' },
          url: `http://localhost:${PORT}/`,
          reuseExistingServer: false,
          timeout: 120_000,
        },
});
