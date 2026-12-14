import { describe, expect, it } from 'bun:test';
import { formatFixed } from '../lib/fuel-receipt/format-fixed';

describe('formatFixed', () => {
  it('prints 2 decimals', () => {
    expect(formatFixed(100)).toBe('100.00');
    expect(formatFixed(1.02)).toBe('1.02');
  });

  it('zero-pads to a total width', () => {
    expect(formatFixed(1.02, 7)).toBe('0001.02');
    expect(formatFixed(318.68, 8)).toBe('00318.68');
  });

  it('never grows past its width', () => {
    expect(formatFixed(999999, 4)).toBe('999999.00');
  });

  it('prints zero for a missing value', () => {
    expect(formatFixed(null)).toBe('0.00');
    expect(formatFixed(null, 6)).toBe('000.00');
  });
});
