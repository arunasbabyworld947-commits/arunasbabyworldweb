import { test, expect } from './fixtures';
import { watchErrors, expectNoHorizontalScroll, jsonLd } from './helpers';

// Every public page opens, has one main heading, a title, a canonical link,
// no script errors and no sideways scrolling.
const PAGES = [
  ['/', /Online Baby Store India/],
  ['/products', /Baby Products Online in India/],
  ['/products?category=toys', /Toys/i],
  ['/products?category=stroller', /Stroller/i],
  ['/products?brand=Mee%20Mee', /Mee Mee/i],
  ['/guides', /Buying Guides/],
  ['/guides/newborn-baby-essentials-checklist', /Newborn Baby Essentials/],
  ['/guides/how-to-choose-a-baby-stroller', /Stroller/],
  ['/about', /About/i],
  ['/contact', /Contact/i],
  ['/terms', /Terms/i],
  ['/privacy', /Privacy/i],
  ['/refund-policy', /Refund/i],
  ['/shipping-policy', /Shipping/i],
  ['/track-order', /Track/i],
];

for (const [path, title] of PAGES) {
  test(`page ${path}`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('h1')).toHaveCount(1);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/^https:\/\/www\.arunasbabyworld\.com/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length || 0).toBeGreaterThan(50);
    await jsonLd(page); // throws if any structured data is broken
    await page.waitForLoadState('networkidle').catch(() => {});
    await expectNoHorizontalScroll(page);
    errors.check();
  });
}

test('unknown pages return a real 404', async ({ page }) => {
  expect((await page.goto('/this-page-does-not-exist')).status()).toBe(404);
  expect((await page.goto('/products/this-product-does-not-exist-123')).status()).toBe(404);
  expect((await page.goto('/guides/not-a-guide')).status()).toBe(404);
});

test('search result pages are kept out of Google', async ({ page }) => {
  await page.goto('/products?search=stroller');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('home page tells Google about the store, delivery and returns', async ({ page }) => {
  await page.goto('/');
  const ld = await jsonLd(page);
  const store = ld.find((b) => [].concat(b['@type']).includes('OnlineStore'));
  expect(store.address.addressLocality).toBe('Guntur');
  expect(store.hasShippingService.shippingConditions).toHaveLength(2);
  expect(store.hasMerchantReturnPolicy.merchantReturnDays).toBe(3);
});

test('guide pages carry article, FAQ and breadcrumb data and link to categories', async ({ page }) => {
  await page.goto('/guides/baby-diaper-size-guide');
  const types = (await jsonLd(page)).map((b) => b['@type']);
  expect(types).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'BreadcrumbList']));
  await expect(page.locator('a[href="/products?category=diaper"]').first()).toBeVisible();
  await page.locator('a[href="/products?category=diaper"]').first().click();
  await expect(page).toHaveURL(/category=diaper/);
});

test('category page lists products in the page itself (for Google)', async ({ request }) => {
  const html = await (await request.get('/products?category=toys')).text();
  const links = html.match(/href="\/products\/[^"?]+"/g) || [];
  expect(links.length).toBeGreaterThanOrEqual(20);
});
