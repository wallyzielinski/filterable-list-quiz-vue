import { defineConfig, devices } from '@playwright/test';

// Behavior suite for the showroom. It is the parity check for the Vue -> React port:
// the React app is done when this passes unchanged (apart from support/app.ts selectors).
const PORT = 4173;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    viewport: { width: 1400, height: 1000 },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 1000 } } }],
  webServer: {
    // The Vue app is static files built into Static/dist; serve the repo root as-is.
    command: `python3 -m http.server ${PORT}`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
    stderr: 'ignore', // python's per-request access log
  },
});
