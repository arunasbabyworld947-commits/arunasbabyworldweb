import { expect } from '@playwright/test';

// Third-party scripts (analytics, Clarity, captcha, fonts) are not under test
const IGNORED = /clarity\.ms|googletagmanager|google-analytics|challenges\.cloudflare|turnstile|fonts\.g|favicon|ERR_BLOCKED|net::ERR_ABORTED|Failed to load resource/i;

/** Collects console errors and failed page scripts; call check() at the end of a test. */
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  return { check: () => expect(errors, errors.join('\n')).toEqual([]) };
}

/** No sideways scrolling on the page. */
export async function expectNoHorizontalScroll(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page is wider than the screen').toBeLessThanOrEqual(1);
}

/** Every JSON-LD block parses; returns them flattened. */
export async function jsonLd(page) {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.flatMap((t) => {
    const v = JSON.parse(t);
    return Array.isArray(v) ? v : [v];
  });
}

/** A product that is in stock and has no colour options, read from the public API. */
export async function inStockProduct(request) {
  const res = await request.get('/api/products?limit=60&inStock=true&sort=createdAt&order=desc');
  expect(res.ok()).toBeTruthy();
  const { products } = await res.json();
  const p = products.find((x) => !x.hasVariants && x.stock > 2 && x.slug);
  expect(p, 'no simple in-stock product found').toBeTruthy();
  return p;
}
