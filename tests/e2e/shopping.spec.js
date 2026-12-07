import { test, expect } from './fixtures';
import { watchErrors, jsonLd, inStockProduct } from './helpers';

// The shopper journey up to the point of paying. Nothing is ordered.

test('search: typo is corrected and results are shown', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/products?search=stroler');
  await expect(page.getByText(/Showing results for/i)).toBeVisible();
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();
  const names = await page.locator('main a[href^="/products/"]').allInnerTexts();
  expect(names.join(' ').toLowerCase()).toMatch(/stroller|pram/);
  errors.check();
});

test('search box suggests as you type and opens results', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the phone layout opens search from an icon; covered by the desktop run');
  await page.goto('/');
  const box = page.getByPlaceholder('Search for products, brands, categories...');
  await box.click();
  await box.pressSequentially('baby lot', { delay: 60 });
  await expect(page.getByText(/baby lotion/i).first()).toBeVisible();
  await box.press('Enter');
  await expect(page).toHaveURL(/search=baby(\+|%20)lot/);
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();
});

test('product page shows name, price, stock and correct Google data', async ({ page, request }) => {
  const errors = watchErrors(page);
  const p = await inStockProduct(request);
  await page.goto(`/products/${p.slug}`);
  await expect(page.locator('h1')).toContainText(p.name.slice(0, 20));
  await expect(page.getByText(/In Stock/i).first()).toBeVisible();
  const selling = p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;
  await expect(page.getByText(`₹${selling.toLocaleString('en-IN')}`).first()).toBeVisible();

  const product = (await jsonLd(page)).find((b) => b['@type'] === 'Product');
  expect(product.offers.price).toBe(selling);
  expect(product.offers.priceCurrency).toBe('INR');
  expect(product.offers.availability).toBe('https://schema.org/InStock');
  expect(product.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(3);
  errors.check();
});

test('old product links with the database id redirect to the readable address', async ({ page, request }) => {
  const p = await inStockProduct(request);
  await page.goto(`/products/${p.id}`);
  await expect(page).toHaveURL(new RegExp(`/products/${p.slug}$`));
});

test('add to cart, change quantity, remove, and log in to order', async ({ page, request }) => {
  const errors = watchErrors(page);
  const p = await inStockProduct(request);
  await page.goto(`/products/${p.slug}`);
  await page.getByRole('button', { name: /Add to Cart/i }).first().click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('cart') || '{}').items?.length || 0)).toBe(1);

  await page.goto('/cart');
  await expect(page.getByText(p.name.slice(0, 25)).first()).toBeVisible();
  await expect(page.getByText(/Please login to continue/i)).toBeVisible();

  // Quantity up: the line total doubles
  const selling = p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;
  await page.getByRole('button', { name: '+' }).first().click();
  await expect(page.getByText(`₹${(selling * 2).toLocaleString('en-IN')}`).first()).toBeVisible();

  // Delivery: free from ₹800, else ₹50
  const sub = selling * 2;
  if (sub >= 800) await expect(page.getByText(/FREE/).first()).toBeVisible();
  else await expect(page.getByText('₹50').first()).toBeVisible();

  // Logged-out shoppers are sent to log in, then back to the cart
  await page.getByRole('button', { name: /PLACE ORDER/i }).click();
  await expect(page).toHaveURL(/\/login\?redirect=(%2F|\/)cart/);

  // Remove the item
  await page.goto('/cart');
  await page.getByRole('button', { name: '🗑️' }).first().click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('cart') || '{}').items?.length || 0)).toBe(0);
  errors.check();
});

test('sorting by price really sorts', async ({ request }) => {
  for (const order of ['asc', 'desc']) {
    const res = await request.get(`/api/products?category=toys&sort=price&order=${order}&limit=24`);
    const { products } = await res.json();
    const prices = products.map((x) => (x.discountPrice > 0 && x.discountPrice < x.price ? x.discountPrice : x.price));
    const sorted = [...prices].sort((a, b) => (order === 'asc' ? a - b : b - a));
    expect(prices).toEqual(sorted);
  }
});

test('category listing loads more products as you scroll', async ({ page }) => {
  await page.goto('/products?category=toys');
  const cards = page.locator('main a[href^="/products/"]');
  await expect(cards.first()).toBeVisible();
  const before = await cards.count();
  // Bring the last card into view, as a shopper scrolling down would
  await expect.poll(async () => {
    await cards.last().scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 600);
    return cards.count();
  }, { timeout: 30_000, intervals: [800] }).toBeGreaterThan(before);
});

test('filters apply within 3 seconds and the Back button undoes a category change', async ({ page, isMobile }) => {
  await page.goto('/products?category=toys');
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();
  // The phone layout keeps filters in a panel opened from the ☰ button
  if (isMobile) await page.locator('button:visible', { hasText: '☰' }).first().click();
  const girl = page.locator('button:visible').filter({ hasText: /^\W*Girl$/ }).first();
  const started = Date.now();
  await girl.click();
  await expect(page).toHaveURL(/gender=girl/, { timeout: 3000 });
  expect(Date.now() - started).toBeLessThan(3000);
  await expect(page.locator('main a[href^="/products/"]').first()).toBeVisible();

  // A different category is a new page: Back returns to the previous one
  // (on phones this is the swipeable category row at the top)
  await page.goto('/products?category=toys');
  await page.locator('button:visible').filter({ hasText: /^\W*Clothing\W*\d*\W*$/ }).first().click();
  await expect(page).toHaveURL(/category=clothing/, { timeout: 3000 });
  await page.goBack();
  await expect(page).toHaveURL(/category=toys/);

  // Sorting applies at once too
  await page.goto('/products?category=toys');
  await page.locator('select:visible').first().selectOption('price-asc');
  await expect(page).toHaveURL(/sort=price-asc/, { timeout: 3000 });
});
