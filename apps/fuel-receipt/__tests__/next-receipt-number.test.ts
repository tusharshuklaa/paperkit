import { describe, expect, it } from 'bun:test';
import { nextReceiptNumber } from '../lib/fuel-receipt/next-receipt-number';

describe('nextReceiptNumber', () => {
  it('increments trailing digits', () => {
    expect(nextReceiptNumber('K4521')).toBe('K4522');
    expect(nextReceiptNumber('77')).toBe('78');
  });

  it('keeps leading zeros and grows on carry', () => {
    expect(nextReceiptNumber('A0099')).toBe('A0100');
    expect(nextReceiptNumber('A999')).toBe('A1000');
  });

  it('suggests nothing when there are no trailing digits', () => {
    expect(nextReceiptNumber('K45A')).toBe('');
    expect(nextReceiptNumber('')).toBe('');
  });
});
