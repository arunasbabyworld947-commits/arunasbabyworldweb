import { describe, it, expect } from 'vitest';
import { productPrices, productInStock, absoluteUrl, SITE_URL } from '@/lib/seo';
import { listingQuery, toSearchParams, LISTING_PAGE_SIZE } from '@/lib/listingParams';
import { isRealBrand, categorySeo } from '@/lib/categorySeo';
import { GUIDES, getGuide } from '@/lib/guides';

describe('productPrices', () => {
  it('uses the sale price when it is lower', () => {
    expect(productPrices({ price: 699, discountPrice: 629 })).toEqual({ price: 699, salePrice: 629, selling: 629 });
  });
  it('ignores a sale price that is not lower, or zero', () => {
    expect(productPrices({ price: 500, discountPrice: 500 }).salePrice).toBeNull();
    expect(productPrices({ price: 500, discountPrice: 0 }).selling).toBe(500);
  });
  it('uses the first colour variant for variant products', () => {
    const p = { hasVariants: true, price: 100, colorVariants: [{ price: 900, discountPrice: 850 }] };
    expect(productPrices(p)).toEqual({ price: 900, salePrice: 850, selling: 850 });
  });
});

describe('productInStock', () => {
  it('reads product stock', () => {
    expect(productInStock({ stock: 3 })).toBe(true);
    expect(productInStock({ stock: 0 })).toBe(false);
  });
  it('reads the first variant for variant products', () => {
    expect(productInStock({ hasVariants: true, stock: 0, colorVariants: [{ stock: 2 }] })).toBe(true);
    expect(productInStock({ hasVariants: true, stock: 9, colorVariants: [{ stock: 0 }] })).toBe(false);
  });
});

describe('absoluteUrl', () => {
  it('prefixes the site address', () => {
    expect(absoluteUrl('/guides')).toBe(`${SITE_URL}/guides`);
    expect(absoluteUrl('guides')).toBe(`${SITE_URL}/guides`);
    expect(absoluteUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
  });
});

describe('listingQuery (products page URL -> API query)', () => {
  const q = (s) => Object.fromEntries(listingQuery(new URLSearchParams(s)));
  it('defaults to newest first, 24 per page', () => {
    expect(q('')).toMatchObject({ page: '1', limit: String(LISTING_PAGE_SIZE), sort: 'createdAt', order: 'desc' });
  });
  it('sorts searches by relevance', () => {
    expect(q('search=stroller')).toMatchObject({ search: 'stroller', sort: 'relevance' });
  });
  it('splits the sort field and order', () => {
    expect(q('sort=price-asc')).toMatchObject({ sort: 'price', order: 'asc' });
  });
  it('swaps min and max price when entered the wrong way round', () => {
    expect(q('minPrice=900&maxPrice=100')).toMatchObject({ minPrice: '100', maxPrice: '900' });
  });
  it('drops prices that are not numbers', () => {
    expect(q('minPrice=abc')).not.toHaveProperty('minPrice');
  });
  it('keeps filters', () => {
    expect(q('category=toys&brand=Mee%20Mee&inStock=true')).toMatchObject({ category: 'toys', brand: 'Mee Mee', inStock: 'true' });
  });
  it('builds URLSearchParams from a Next.js searchParams object', () => {
    expect(toSearchParams({ category: 'toys', search: 'car' }).get('category')).toBe('toys');
  });
});

describe('category and brand text', () => {
  it('filters placeholder brand names', () => {
    for (const b of ['Brands', 'generic', 'N/A', 'Others', '-']) expect(isRealBrand(b)).toBe(false);
    for (const b of ['Mee Mee', 'R for Rabbit', 'LuvLap']) expect(isRealBrand(b)).toBe(true);
  });
  it('fixes the "Brest Pumps" spelling in headings', () => {
    expect(categorySeo({ slug: 'brest-pumps', name: 'Brest Pumps' }).h1).toBe('Breast Pumps');
  });
  it('writes text for categories without hand-written copy', () => {
    const seo = categorySeo({ slug: 'new-thing', name: 'Night Lamps' });
    expect(seo.title).toMatch(/Night Lamps/);
    expect(seo.faqs.length).toBeGreaterThan(0);
  });
});

describe('buying guides', () => {
  it('have unique slugs and full content', () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.title.length).toBeLessThanOrEqual(70);
      expect(g.description.length).toBeGreaterThan(80);
      expect(g.description.length).toBeLessThanOrEqual(220);
      expect(g.sections.length).toBeGreaterThanOrEqual(3);
      expect(g.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('only link to product categories', () => {
    for (const g of GUIDES) for (const s of g.sections) for (const l of s.links || []) {
      expect(l.href).toMatch(/^\/products\?category=[a-z0-9-]+$/);
    }
  });
  it('are found by slug', () => {
    expect(getGuide('baby-diaper-size-guide')?.title).toMatch(/Diaper/);
    expect(getGuide('nope')).toBeNull();
  });
});
