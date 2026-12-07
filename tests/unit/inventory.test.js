import { describe, it, expect, vi, beforeEach } from 'vitest';

// In-memory stock table standing in for the database
const stock = new Map();
const names = new Map();
vi.mock('@/lib/prisma', () => ({
  default: {
    product: {
      // Same rule as the real query: only take stock when enough is left
      updateMany: vi.fn(async ({ where, data }) => {
        const have = stock.get(where.id) ?? 0;
        if (have < where.stock.gte) return { count: 0 };
        stock.set(where.id, have - data.stock.decrement);
        return { count: 1 };
      }),
      update: vi.fn(async ({ where, data }) => {
        stock.set(where.id, (stock.get(where.id) ?? 0) + data.stock.increment);
        return {};
      }),
      findUnique: vi.fn(async ({ where }) => ({ stock: stock.get(where.id) ?? 0, name: names.get(where.id) })),
    },
    order: {
      findUnique: vi.fn(async () => null),
      updateMany: vi.fn(async () => ({ count: 1 })),
      update: vi.fn(async () => ({})),
    },
  },
}));

const { reserveStock, outOfStockMessage } = await import('@/lib/inventory');

beforeEach(() => {
  stock.clear();
  stock.set('bottle', 5);
  stock.set('stroller', 1);
  names.set('bottle', 'Sipper Bottle');
  names.set('stroller', 'Travel Stroller');
});

describe('reserveStock', () => {
  it('takes stock for every item', async () => {
    const r = await reserveStock([{ productId: 'bottle', quantity: 2 }, { productId: 'stroller', quantity: 1 }]);
    expect(r).toEqual({ ok: true });
    expect(stock.get('bottle')).toBe(3);
    expect(stock.get('stroller')).toBe(0);
  });

  it('is all-or-nothing: puts back what it took when one item is short', async () => {
    const r = await reserveStock([{ productId: 'bottle', quantity: 2 }, { productId: 'stroller', quantity: 2 }]);
    expect(r.ok).toBe(false);
    expect(r.outOfStock).toEqual([{ productId: 'stroller', name: 'Travel Stroller', available: 1 }]);
    expect(stock.get('bottle')).toBe(5);
    expect(stock.get('stroller')).toBe(1);
  });

  it('never sells the last item twice when two shoppers order at once', async () => {
    const [a, b] = await Promise.all([
      reserveStock([{ productId: 'stroller', quantity: 1 }]),
      reserveStock([{ productId: 'stroller', quantity: 1 }]),
    ]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect(stock.get('stroller')).toBe(0);
  });

  it('treats a missing or zero quantity as 1', async () => {
    await reserveStock([{ productId: 'bottle' }, { productId: 'bottle', quantity: 0 }]);
    expect(stock.get('bottle')).toBe(3);
  });

  it('explains what is out of stock', async () => {
    const r = await reserveStock([{ productId: 'stroller', quantity: 3 }]);
    expect(outOfStockMessage(r.outOfStock)).toMatch(/Travel Stroller/);
  });
});
