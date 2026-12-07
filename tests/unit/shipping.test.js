import { describe, it, expect, vi } from 'vitest';

// The cart file is a React client module; only its pure helpers are used here
vi.mock('next-auth/react', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }));

const { calculateShipping } = await import('@/lib/shippingCharge');
const { calculateShippingFee } = await import('@/context/CartContext');
const { shippingCost, FREE_DELIVERY_FROM, DELIVERY_CHARGE } = await import('@/lib/seo');

const toy = (price, quantity = 1) => ({ price, quantity, categorySlug: 'toys', categoryName: 'Toys' });
const food = (price, quantity = 1) => ({ price, quantity, categorySlug: 'baby-food', categoryName: 'Baby Food' });
const GUNTUR = { pincode: '522007' };
const ELSEWHERE = { pincode: '500001' };
const subtotal = (items) => items.reduce((s, i) => s + i.price * i.quantity, 0);

describe('server delivery charge', () => {
  it('charges ₹50 under ₹800', () => {
    expect(calculateShipping([toy(799)], 799, ELSEWHERE, 'Razorpay')).toBe(50);
  });
  it('is free from ₹800', () => {
    expect(calculateShipping([toy(800)], 800, ELSEWHERE, 'Razorpay')).toBe(0);
  });
  it('adds ₹20 for Cash on Delivery', () => {
    expect(calculateShipping([toy(900)], 900, ELSEWHERE, 'COD')).toBe(20);
    expect(calculateShipping([toy(100)], 100, ELSEWHERE, 'COD')).toBe(70);
  });
  it('delivers food free in Guntur', () => {
    expect(calculateShipping([food(300)], 300, GUNTUR, 'Razorpay')).toBe(0);
  });
  it('delivers 2+ food items free outside Guntur, 1 item for ₹50', () => {
    expect(calculateShipping([food(300, 2)], 600, ELSEWHERE, 'Razorpay')).toBe(0);
    expect(calculateShipping([food(300)], 300, ELSEWHERE, 'Razorpay')).toBe(50);
  });
  it('charges ₹50 for mixed food + other items outside Guntur, even over ₹800', () => {
    // Store rule: worth knowing, because the website tells Google "free delivery from ₹800"
    expect(calculateShipping([food(300), toy(900)], 1200, ELSEWHERE, 'Razorpay')).toBe(50);
  });
  it('is zero for an empty order', () => {
    expect(calculateShipping([], 0, ELSEWHERE, 'COD')).toBe(0);
  });
});

describe('cart and server agree on the delivery charge', () => {
  const carts = {
    'cheap toy': [toy(299)],
    'toy at ₹800': [toy(800)],
    'two toys over ₹800': [toy(450, 2)],
    'one food item': [food(400)],
    'two food items': [food(400, 2)],
    'food + toy under ₹800': [food(200), toy(300)],
    'food + toy over ₹800': [food(200), toy(900)],
  };
  const places = { Guntur: GUNTUR, 'outside Guntur': ELSEWHERE };
  const payments = ['Razorpay', 'COD'];

  for (const [cartName, items] of Object.entries(carts)) {
    for (const [placeName, address] of Object.entries(places)) {
      for (const pay of payments) {
        it(`${cartName}, ${placeName}, ${pay}`, () => {
          const server = calculateShipping(items, subtotal(items), address, pay);
          const cart = calculateShippingFee({ items, subtotal: subtotal(items), address, paymentMethod: pay }).totalShipping;
          expect(cart).toBe(server);
        });
      }
    }
  }
});

describe('what the website tells Google matches checkout (non-food, online payment)', () => {
  it.each([[1], [499], [799], [800], [1500]])('order of ₹%i', (price) => {
    expect(shippingCost(price)).toBe(calculateShipping([toy(price)], price, ELSEWHERE, 'Razorpay'));
  });
  it('uses the same threshold and charge', () => {
    expect(FREE_DELIVERY_FROM).toBe(800);
    expect(DELIVERY_CHARGE).toBe(50);
  });
});
