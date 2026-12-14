import { expect, test } from 'bun:test';
import { warpReceipt } from '../lib/fuel-receipt/warp-receipt';

test.each([false, true])(
  'a stroke bends only where it crosses a crease (tapered: %s)',
  (tapered) => {
    const width = 300;
    const height = 300;
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    for (let pixel = 148 * width; pixel < 153 * width; pixel++) {
      data.fill(0, pixel * 4, pixel * 4 + 3);
    }
    const ridge = {
      type: 'crease',
      tapered,
      x1: 0,
      y1: 0.25,
      x2: 1,
      y2: 0.75,
      width: 0.04,
      alpha: 0.12,
    } as const;
    warpReceipt({ width, height, data }, [ridge]);
    const darkRows = (col: number) =>
      Array.from({ length: height }, (_, row) => row).filter(
        (row) => (data[(row * width + col) * 4] ?? 255) < 100,
      );
    expect(darkRows(5)).toEqual([148, 149, 150, 151, 152]);
    const crossing = darkRows(150);
    expect(crossing[0]).toBeGreaterThan(148);
    expect(crossing.length).toBeGreaterThan(2);
    expect(crossing.length).toBeLessThanOrEqual(5);
  },
);
