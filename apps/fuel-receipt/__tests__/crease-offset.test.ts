import { expect, test } from 'bun:test';
import { creaseOffset } from '../lib/fuel-receipt/crease-offset';

test.each([false, true])(
  'ink compresses across the ridge without reversing (tapered: %s)',
  (tapered) => {
    const ridge = {
      type: 'crease',
      tapered,
      x1: 0,
      y1: 0.5,
      x2: 1,
      y2: 0.5,
      width: 0.04,
      alpha: 0.12,
    } as const;
    const { vertical } = creaseOffset([ridge], 80, 100);
    const source = (top: number) => top - (vertical[top * 80 + 40] ?? 0);
    const gap = source(51) - source(49);
    expect(gap).toBeGreaterThan(2.01);
    expect(gap).toBeLessThan(3);
  },
);

test('ink follows the sloping ridge only within the crease', () => {
  const fold = {
    type: 'crease',
    tapered: false,
    x1: 0,
    y1: 0.4,
    x2: 1,
    y2: 0.6,
    width: 0.04,
    alpha: 0.12,
  } as const;
  const { horizontal, vertical, elevation } = creaseOffset([fold], 80, 100);
  const peak = 50 * 80 + 40;
  expect(horizontal[peak]).toBeLessThan(0);
  expect(vertical[peak]).toBeGreaterThan(vertical[peak - 80] ?? 0);
  expect(elevation[peak]).toBeGreaterThan(elevation[peak - 80] ?? 0);
  expect(vertical[50 * 80]).toBe(0);
  const tapered = creaseOffset([{ ...fold, tapered: true }], 80, 100);
  expect(tapered.vertical[40 * 80]).toBe(0);
});
