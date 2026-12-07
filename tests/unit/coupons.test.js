import { describe, it, expect, vi, beforeEach } from 'vitest';

// The database is replaced with an in-memory fake: nothing touches the real store
const db = { coupon: null, products: [] };
vi.mock('@/lib/prisma', () => ({
  default: {
    coupon: { findFirst: vi.fn(async () => db.coupon) },
    product: { findMany: vi.fn(async ({ where }) => db.products.filter((p) => where.id.in.includes(p.id))) },
  },
}));

const { evaluateCoupon } = await import('@/lib/coupons');

const future = new Date(Date.now() + 864e5).toISOString();
const past = new Date(Date.now() - 864e5).toISOString();
const coupon = (over = {}) => ({
  code: 'BABY10', isActive: true, expiryDate: future, usageLimit: null, usedCount: 0,
  minOrderValue: 0, discountType: 'percentage', discountValue: 10, maxDiscount: null,
  applicableCategories: [], categoryBrandExclusions: {}, ...over,
});

beforeEach(() => {
  db.coupon = coupon();
  db.products = [
    { id: 'p1', brand: 'Mee Mee', categoryId: 'c-toys', category: { id: 'c-toys', name: 'Toys', slug: 'toys' } },
    { id: 'p2', brand: 'LuvLap', categoryId: 'c-gear', category: { id: 'c-gear', name: 'Strollers', slug: 'stroller' } },
  ];
});

describe('evaluateCoupon', () => {
  it('needs a code', async () => {
    expect(await evaluateCoupon({ code: '' })).toEqual({ error: 'Coupon code is required' });
  });
  it('rejects unknown, inactive, expired and used-up coupons', async () => {
    db.coupon = null;
    expect((await evaluateCoupon({ code: 'X', orderTotal: 500 })).error).toMatch(/Invalid/);
    db.coupon = coupon({ isActive: false });
    expect((await evaluateCoupon({ code: 'X', orderTotal: 500 })).error).toMatch(/no longer active/);
    db.coupon = coupon({ expiryDate: past });
    expect((await evaluateCoupon({ code: 'X', orderTotal: 500 })).error).toMatch(/expired/);
    db.coupon = coupon({ usageLimit: 5, usedCount: 5 });
    expect((await evaluateCoupon({ code: 'X', orderTotal: 500 })).error).toMatch(/limit/);
  });
  it('enforces the minimum order value', async () => {
    db.coupon = coupon({ minOrderValue: 1000 });
    expect((await evaluateCoupon({ code: 'X', orderTotal: 999 })).error).toMatch(/Minimum order of ₹1,000/);
  });
  it('gives a percentage off, rounded, with a cap', async () => {
    const items = [{ productId: 'p1', price: 1234, quantity: 1 }];
    expect((await evaluateCoupon({ code: 'X', orderTotal: 1234, items })).discountAmount).toBe(123);
    db.coupon = coupon({ maxDiscount: 100 });
    expect((await evaluateCoupon({ code: 'X', orderTotal: 1234, items })).discountAmount).toBe(100);
  });
  it('never gives a flat discount bigger than the eligible items', async () => {
    db.coupon = coupon({ discountType: 'fixed', discountValue: 500 });
    const items = [{ productId: 'p1', price: 300, quantity: 1 }];
    expect((await evaluateCoupon({ code: 'X', orderTotal: 300, items })).discountAmount).toBe(300);
  });
  it('only discounts items in the coupon categories (by id or slug)', async () => {
    const items = [
      { productId: 'p1', price: 1000, quantity: 1 },
      { productId: 'p2', price: 5000, quantity: 1 },
    ];
    db.coupon = coupon({ applicableCategories: ['c-toys'] });
    let r = await evaluateCoupon({ code: 'X', orderTotal: 6000, items });
    expect(r.eligibleItemsTotal).toBe(1000);
    expect(r.discountAmount).toBe(100);
    db.coupon = coupon({ applicableCategories: ['stroller'] });
    r = await evaluateCoupon({ code: 'X', orderTotal: 6000, items });
    expect(r.eligibleItemsTotal).toBe(5000);
  });
  it('skips excluded brands and explains when nothing is left', async () => {
    db.coupon = coupon({ categoryBrandExclusions: { 'c-toys': ['mee mee'] } });
    const r = await evaluateCoupon({ code: 'X', orderTotal: 1000, items: [{ productId: 'p1', price: 1000, quantity: 1 }] });
    expect(r.error).toMatch(/excluded brands/);
  });
  it('trusts the database, not the cart, for a product\'s category', async () => {
    db.coupon = coupon({ applicableCategories: ['c-toys'] });
    // Cart claims the stroller is a toy; the database says otherwise
    const items = [{ productId: 'p2', price: 5000, quantity: 1, categoryId: 'c-toys' }];
    expect((await evaluateCoupon({ code: 'X', orderTotal: 5000, items })).error).toMatch(/No eligible items/);
  });
});
