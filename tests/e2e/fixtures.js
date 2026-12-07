import { test as base, expect } from '@playwright/test';

// Every test page blocks the visitor-statistics call, so test runs never add
// fake visits to the live database's page-visit records.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/api/track', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    // The free IP-location service limits requests; answer it locally (a Hyderabad visitor)
    await page.route('https://ipapi.co/**', (route) => route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ postal: '500001', city: 'Hyderabad' }),
    }));
    await use(page);
  },
});
export { expect };
