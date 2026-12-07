import { test, expect } from './fixtures';

// Login, sign-up and admin pages, without logging in or creating accounts.

test('login page: phone by default, switch to email for admin', async ({ page }) => {
  await page.goto('/login');
  const field = page.locator('#phone');
  await expect(field).toHaveAttribute('type', 'tel');
  await page.getByRole('button', { name: 'Sign in with email' }).click();
  await expect(field).toHaveAttribute('type', 'email');
  await expect(page.locator('label[for="phone"]')).toHaveText('Email');
  await page.getByRole('button', { name: 'Use phone number' }).click();
  await expect(field).toHaveAttribute('type', 'tel');
});

test('login page asks for both fields before anything is sent', async ({ page }) => {
  await page.goto('/login');
  let authCalls = 0;
  page.on('request', (r) => { if (r.url().includes('/api/auth/callback')) authCalls++; });
  await page.locator('#phone').fill('9876543210');
  await page.locator('form').evaluate((f) => f.requestSubmit());
  await page.waitForTimeout(500);
  expect(authCalls).toBe(0);
});

test('sign-up page has every field and the policy tick box', async ({ page }) => {
  await page.goto('/register');
  for (const label of ['Full Name', 'Phone Number', 'Email Address', 'Password', 'Confirm Password']) {
    await expect(page.getByText(label, { exact: false }).first()).toBeVisible();
  }
  await expect(page.getByRole('checkbox')).toHaveCount(1);
});

test('admin login page does not show any password', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.locator('body')).not.toContainText('admin123');
  await expect(page.getByRole('button', { name: 'Fill' })).toHaveCount(0);
});

test('admin pages send logged-out visitors to the admin login', async ({ page }) => {
  for (const path of ['/admin/dashboard', '/admin/orders', '/admin/products']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
});

test('my orders page points to the profile, which asks logged-out visitors to log in', async ({ page }) => {
  await page.goto('/orders');
  await expect(page.getByRole('link', { name: /View My Orders/ })).toBeVisible();
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login/);
});
