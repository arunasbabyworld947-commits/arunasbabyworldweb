import { defineConfig, devices } from '@playwright/test';

// Browser tests that click through the store like a shopper: npm run test:e2e
// They only read: nothing logs in, places an order or writes to the database.
// Runs against a local production build (npm run build first), or set
// E2E_BASE_URL to test a deployed site, e.g. E2E_BASE_URL=https://www.arunasbabyworld.com
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3005';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 4,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: BASE_URL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: 'npx next start -p 3005', url: BASE_URL, reuseExistingServer: true, timeout: 120_000 },
});
