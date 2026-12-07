import { describe, it, expect } from 'vitest';
import {
  validateCheckoutRules, isFoodItem, MAX_COD_LIMIT_NON_GUNTUR, BABY_FOOD_CATEGORY_ID,
} from '@/lib/checkoutRules';

const toy = (price, quantity = 1) => ({ price, quantity, categorySlug: 'toys' });
const food = (price, quantity = 1) => ({ price, quantity, categorySlug: 'baby-food' });

describe('isFoodItem', () => {
  it('detects food by category id, slug, name or flag', () => {
    expect(isFoodItem({ categoryId: BABY_FOOD_CATEGORY_ID })).toBe(true);
    expect(isFoodItem({ categorySlug: 'baby-food' })).toBe(true);
    expect(isFoodItem({ category: { name: 'Baby Food' } })).toBe(true);
    expect(isFoodItem({ isFood: true })).toBe(true);
  });
  it('does not treat other products as food', () => {
    expect(isFoodItem({ categorySlug: 'toys', categoryName: 'Toys' })).toBe(false);
    expect(isFoodItem(null)).toBe(false);
  });
});

describe('food minimum order value', () => {
  it('blocks food-only carts under ₹1,500', () => {
    const r = validateCheckoutRules({ cartItems: [food(600)] });
    expect(r.isFoodMovValid).toBe(false);
    expect(r.foodMovError).toMatch(/₹900 more/);
  });
  it('allows food-only carts from ₹1,500', () => {
    expect(validateCheckoutRules({ cartItems: [food(750, 2)] }).isFoodMovValid).toBe(true);
  });
  it('waives the minimum when non-food items are ₹500 or more', () => {
    expect(validateCheckoutRules({ cartItems: [food(200), toy(500)] }).isFoodMovValid).toBe(true);
    expect(validateCheckoutRules({ cartItems: [food(200), toy(499)] }).isFoodMovValid).toBe(false);
  });
  it('uses the sale price when there is one', () => {
    const r = validateCheckoutRules({ cartItems: [{ price: 2000, discountPrice: 1400, categorySlug: 'baby-food' }] });
    expect(r.foodTotal).toBe(1400);
    expect(r.isFoodMovValid).toBe(false);
  });
});

describe('Cash on Delivery', () => {
  it('is available for normal orders', () => {
    expect(validateCheckoutRules({ cartItems: [toy(999)], pincode: '500001' }).isCodAvailable).toBe(true);
  });
  it('is off when the admin switches it off', () => {
    const r = validateCheckoutRules({ cartItems: [toy(999)], isCodAdminEnabled: false });
    expect(r.isCodAvailable).toBe(false);
  });
  it('is off for food-only orders', () => {
    expect(validateCheckoutRules({ cartItems: [food(1600)], pincode: '522007' }).isCodAvailable).toBe(false);
  });
  it(`is limited to ₹${MAX_COD_LIMIT_NON_GUNTUR} outside Guntur`, () => {
    expect(validateCheckoutRules({ cartItems: [toy(4000)], pincode: '500001' }).isCodAvailable).toBe(true);
    expect(validateCheckoutRules({ cartItems: [toy(4001)], pincode: '500001' }).isCodAvailable).toBe(false);
  });
  it('has no limit for Guntur pincodes', () => {
    const r = validateCheckoutRules({ cartItems: [toy(9000)], pincode: '522007' });
    expect(r.isGunturPincode).toBe(true);
    expect(r.isCodAvailable).toBe(true);
  });
  it('checks the limit against the final total (after coupons) when given', () => {
    expect(validateCheckoutRules({ cartItems: [toy(4500)], pincode: '500001', finalTotal: 3900 }).isCodAvailable).toBe(true);
  });
});
