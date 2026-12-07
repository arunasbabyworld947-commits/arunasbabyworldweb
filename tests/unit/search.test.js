import { describe, it, expect, vi, beforeAll } from 'vitest';

// A small sample catalog instead of the real database
const P = (id, name, brand, cat, extra = {}) => ({
  id, name, slug: id, brand, tags: [], gender: '', color: '', material: '', ageGroup: '',
  shortDescription: '', description: '', price: 999, discountPrice: 0, discountPercent: 0,
  stock: 5, rating: 4, numReviews: 2, isFeatured: false, isTrending: false,
  createdAt: new Date('2026-01-01'), categoryId: `c-${cat}`, images: [], colorVariants: [],
  category: { id: `c-${cat}`, name: cat, slug: cat.toLowerCase().replace(/\s+/g, '-') }, ...extra,
});
const ROWS = [
  P('stroller-1', 'LuvLap Galaxy Baby Stroller with Canopy', 'LuvLap', 'Stroller'),
  P('pram-1', 'R for Rabbit Lollipop Lite Baby Pram', 'R for Rabbit', 'Prams'),
  P('diaper-1', 'Pampers Baby Dry Pants Diapers Medium 56', 'Pampers', 'Diaper'),
  P('lotion-1', 'Himalaya Baby Lotion 200ml', 'Himalaya', 'Baby Body Care'),
  P('tshirt-1', 'Boys Cotton T Shirt Pack of 3', 'Little Kangaroos', 'Clothing'),
  P('cradle-1', 'Wooden Baby Cradle Jhula with Mosquito Net', 'Baby Grow', 'Cradles Cribs'),
  P('car-1', 'Kids Electric Jeep Car 12V with Remote', 'Toyzone', 'Electric Vehicles'),
  P('carrier-1', 'Ergonomic Baby Carrier 4 in 1', 'Mee Mee', 'Baby Carriers'),
  P('care-1', 'Baby Care Gift Set', 'Mee Mee', 'Baby Care'),
  P('bottle-1', 'Feeding Bottle 250ml Anti Colic', 'Philips Avent', 'Baby Feeding'),
];

// Shaped like the raw MongoDB answer the index loader asks for
const RAW = ROWS.map((p) => ({
  _id: { $oid: p.id }, name: p.name, slug: p.slug, brand: p.brand, tags: p.tags, gender: p.gender,
  price: p.price, discountPrice: p.discountPrice, stock: { $numberInt: String(p.stock) }, rating: p.rating,
  numReviews: p.numReviews, isFeatured: false, isTrending: false, createdAt: { $date: p.createdAt.toISOString() },
  categoryId: { $oid: p.categoryId }, shortDescription: '', description: '', image: null, colorNames: [],
}));
const CATS = [...new Map(ROWS.map((p) => [p.category.id, p.category])).values()];

vi.mock('@/lib/prisma', () => ({
  default: {
    product: { aggregateRaw: vi.fn(async () => RAW) },
    category: { findMany: vi.fn(async () => CATS) },
  },
}));

const { getSearchIndex, rankDocs, buildSuggestions, normalizeText, stem, queryTokens } = await import('@/lib/search');

let idx;
const search = (q) => rankDocs(idx, idx.docs, q);
const ids = (q) => search(q).ranked.map((r) => r.doc.id);

beforeAll(async () => { idx = await getSearchIndex(); });

describe('text handling', () => {
  it('splits numbers from units and folds compounds', () => {
    expect(normalizeText('Lotion 200ml')).toBe('lotion 200 ml');
    expect(normalizeText('T Shirt')).toBe('tshirt');
  });
  it('makes plurals singular', () => {
    expect(stem('diapers')).toBe('diaper');
    expect(stem('nappies')).toBe('nappy');
    expect(stem('dress')).toBe('dress');
  });
  it('ignores filler words', () => {
    expect(queryTokens('lotion for the baby').map((t) => t.raw)).toEqual(['lotion', 'baby']);
  });
});

describe('search results', () => {
  it('finds exact words', () => {
    expect(ids('stroller')[0]).toBe('stroller-1');
  });
  it('matches words in any order', () => {
    expect(ids('lotion baby')[0]).toBe('lotion-1');
  });
  it('fixes typos and says what it searched for', () => {
    const r = search('stroler');
    expect(r.ranked[0].doc.id).toBe('stroller-1');
    expect(r.correctedQuery).toBe('stroller');
  });
  it('understands plurals', () => {
    expect(ids('diaper')).toContain('diaper-1');
    expect(ids('strollers')[0]).toBe('stroller-1');
  });
  it('understands Indian synonyms', () => {
    expect(ids('jhula')).toContain('cradle-1');
    expect(ids('nappy')).toContain('diaper-1');
    expect(ids('pram')).toEqual(expect.arrayContaining(['pram-1', 'stroller-1']));
  });
  it('treats "t shirt" and "tshirt" the same', () => {
    expect(ids('tshirt')[0]).toBe('tshirt-1');
    expect(ids('t shirt')[0]).toBe('tshirt-1');
  });
  it('does not match "car" inside "care" or "carrier"', () => {
    const r = ids('car');
    expect(r).toContain('car-1');
    expect(r).not.toContain('care-1');
    expect(r).not.toContain('carrier-1');
  });
  it('searches by brand', () => {
    expect(ids('mee mee')).toEqual(expect.arrayContaining(['carrier-1', 'care-1']));
  });
  it('returns nothing for gibberish', () => {
    expect(search('qwxzvb').ranked).toHaveLength(0);
  });
});

describe('index loading', () => {
  it('reads ids, numbers, dates and categories from the raw database answer', () => {
    const doc = idx.docs.find((d) => d.id === 'stroller-1');
    expect(doc.stock).toBe(5);
    expect(doc.category.slug).toBe('stroller');
    expect(doc.createdAt).toBe(new Date('2026-01-01').getTime());
    expect(idx.brandLabels.get('r for rabbit')).toBe('R for Rabbit');
  });
});

describe('suggestions while typing', () => {
  it('completes a half-typed word', () => {
    const r = rankDocs(idx, idx.docs, 'baby lot', { mode: 'suggest' });
    const s = buildSuggestions(idx, r, 'baby lot');
    expect(s.join(' | ')).toMatch(/baby lotion/);
  });
});
