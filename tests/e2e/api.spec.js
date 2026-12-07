import { test, expect } from './fixtures';

// Public data feeds work, and private data needs a login. Read-only requests,
// plus write requests that must be refused before they reach the database.

test.describe.configure({ mode: 'parallel' });

test('product, category, brand and search APIs answer', async ({ request }) => {
  const products = await (await request.get('/api/products?limit=5')).json();
  expect(products.products.length).toBe(5);
  expect(products.pagination.total).toBeGreaterThan(1000);

  const cats = await (await request.get('/api/categories')).json();
  expect((cats.categories || cats).length).toBeGreaterThan(10);

  const suggest = await (await request.get('/api/search/suggest?q=diap')).json();
  expect(JSON.stringify(suggest).toLowerCase()).toContain('diaper');
});

test('every product the API lists can be opened', async ({ request }) => {
  const { products } = await (await request.get('/api/products?limit=12&sort=createdAt&order=desc')).json();
  for (const p of products) {
    expect((await request.get(`/products/${p.slug || p.id}`, { maxRedirects: 0 })).status(), p.slug).toBe(200);
  }
});

test('private data needs a login', async ({ request }) => {
  const checks = [
    ['GET', '/api/orders'],
    ['GET', '/api/admin/dashboard'],
    ['GET', '/api/admin/users'],
    ['GET', '/api/debug'],
    ['GET', '/api/debug-refunds'],
    ['GET', '/api/users/addresses'],
    ['POST', '/api/orders'],
    ['POST', '/api/payment/create-order'],
    ['POST', '/api/products'],
    ['POST', '/api/coupons'],
    ['POST', '/api/admin/products/bulk'],
  ];
  for (const [method, path] of checks) {
    const res = await request.fetch(path, { method, data: method === 'POST' ? {} : undefined, maxRedirects: 0 });
    expect([401, 403, 405], `${method} ${path} returned ${res.status()}`).toContain(res.status());
  }
});

test('sitemap, robots and Google Shopping feed are valid', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap: https:\/\/www\.arunasbabyworld\.com\/sitemap\.xml/);
  expect(robots).toMatch(/Disallow: \/admin/);

  const sitemap = await (await request.get('/sitemap.xml')).text();
  const locs = sitemap.match(/<loc>/g) || [];
  expect(locs.length).toBeGreaterThan(1500);
  expect(sitemap).toContain('/guides/newborn-baby-essentials-checklist');
  expect(sitemap).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);

  const feed = await request.get('/feeds/google-merchant.xml');
  expect(feed.headers()['content-type']).toMatch(/xml/);
  const xml = await feed.text();
  const items = xml.match(/<item>/g) || [];
  expect(items.length).toBeGreaterThan(1500);
  const ids = [...xml.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(ids.length);
  // No product listed at ₹0 (a ₹0 delivery price inside <g:shipping> is fine)
  const withoutShipping = xml.replace(/<g:shipping>.*?<\/g:shipping>/g, '');
  expect(withoutShipping).not.toMatch(/<g:price>0\.00 INR/);
});
