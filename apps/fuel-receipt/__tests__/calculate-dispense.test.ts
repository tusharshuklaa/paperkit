import { describe, expect, it } from 'bun:test';
import { calculateDispense } from '../lib/fuel-receipt/calculate-dispense';

describe('calculateDispense', () => {
  it('derives volume from amount and rate, rounded to 2 decimals', () => {
    expect(
      calculateDispense({ presetType: 'amount', rate: 98.25, amount: 100, volume: null }),
    ).toEqual({
      amount: 100,
      volume: 1.02,
    });
    expect(
      calculateDispense({ presetType: 'amount', rate: 102.5, amount: 500, volume: null }),
    ).toEqual({
      amount: 500,
      volume: 4.88,
    });
  });

  it('derives amount from volume and rate, rounded to 2 decimals', () => {
    expect(
      calculateDispense({ presetType: 'volume', rate: 95.7, amount: null, volume: 3.33 }),
    ).toEqual({
      amount: 318.68,
      volume: 3.33,
    });
  });

  it('returns nulls, never NaN, for empty or zero input', () => {
    const empty = { amount: null, volume: null };
    expect(
      calculateDispense({ presetType: 'amount', rate: null, amount: null, volume: null }),
    ).toEqual(empty);
    expect(calculateDispense({ presetType: 'amount', rate: 0, amount: 100, volume: null })).toEqual(
      {
        amount: 100,
        volume: null,
      },
    );
    expect(
      calculateDispense({ presetType: 'amount', rate: 98.25, amount: 0, volume: null }),
    ).toEqual(empty);
    expect(
      calculateDispense({ presetType: 'volume', rate: 98.25, amount: null, volume: 0 }),
    ).toEqual(empty);
  });

  it('returns null instead of Infinity for a tiny rate', () => {
    const result = calculateDispense({
      presetType: 'amount',
      rate: 1e-320,
      amount: 1e300,
      volume: null,
    });
    expect(result.volume).toBeNull();
  });

  it('keeps the 9999.99 boundary exact', () => {
    expect(
      calculateDispense({ presetType: 'volume', rate: 100, amount: null, volume: 9999.99 }),
    ).toEqual({
      amount: 999999,
      volume: 9999.99,
    });
  });
});
