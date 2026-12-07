import { describe, it, expect } from 'vitest';
import { normalizePhone, isValidPhone, isValidEmail } from '@/lib/phone';

describe('normalizePhone', () => {
  it.each([
    ['9876543210', '9876543210'],
    ['+91 98765 43210', '9876543210'],
    ['919876543210', '9876543210'],
    ['09876543210', '9876543210'],
    ['98765-43210', '9876543210'],
    ['  6000000000 ', '6000000000'],
  ])('accepts %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    ['5876543210', 'starts with 5'],
    ['987654321', '9 digits'],
    ['98765432101', '11 digits without a leading 0'],
    ['abcdefghij', 'letters'],
    ['', 'empty'],
    [null, 'null'],
  ])('rejects %s (%s)', (input) => {
    expect(normalizePhone(input)).toBe('');
    expect(isValidPhone(input)).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('accepts normal addresses', () => {
    expect(isValidEmail('parent@example.com')).toBe(true);
    expect(isValidEmail('  a.b+c@shop.co.in ')).toBe(true);
  });
  it('rejects broken addresses', () => {
    expect(isValidEmail('parent@example')).toBe(false);
    expect(isValidEmail('parent example.com')).toBe(false);
    expect(isValidEmail('@example.com')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});
