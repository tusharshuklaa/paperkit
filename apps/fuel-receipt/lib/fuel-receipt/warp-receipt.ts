import { creaseOffset } from './crease-offset';
import type { EffectOp } from './effect-op';
import { seededRandom } from './seeded-random';

export function warpReceipt(image: Pick<ImageData, 'width' | 'height' | 'data'>, ops: EffectOp[]) {
  const { width, height } = image;
  const { horizontal, vertical, elevation } = creaseOffset(ops, width, height);
  const source = image.data.slice();
  const grain = seededRandom(17);
  const ambient = ops.some((op) => op.type === 'crease' && op.tapered) ? 0.935 : 0.97;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const index = row * width + col;
      const lift = elevation[index];
      const base = ambient + (grain() - 0.5) * 0.025;
      if (!lift) {
        for (let channel = 0; channel < 3; channel++) {
          const offset = 4 * index + channel;
          image.data[offset] = base * (source[offset] ?? 0);
        }
        continue;
      }
      const left = Math.max(0, Math.min(width - 1, col - (horizontal[index] ?? 0)));
      const top = Math.max(0, Math.min(height - 1, row - (vertical[index] ?? 0)));
      const across = left - Math.floor(left);
      const down = top - Math.floor(top);
      const pixel = 4 * (Math.floor(top) * width + Math.floor(left));
      const next = left < width - 1 ? 4 : 0;
      const below = top < height - 1 ? 4 * width : 0;
      const dx =
        col >= 3 && col < width - 3
          ? ((elevation[index + 3] ?? lift) - (elevation[index - 3] ?? lift)) / 6
          : 0;
      const dy =
        ((elevation[index + 3 * width] ?? lift) - (elevation[index - 3 * width] ?? lift)) / 6;
      const light =
        base + 0.38 * ((1 + 0.5 * dx + 0.7 * dy) / Math.sqrt(1 + dx * dx + dy * dy) - 1);
      for (let channel = 0; channel < 3; channel++) {
        const start = pixel + channel;
        const upper = (source[start] ?? 0) * (1 - across) + (source[start + next] ?? 0) * across;
        const lower =
          (source[start + below] ?? 0) * (1 - across) +
          (source[start + below + next] ?? 0) * across;
        image.data[4 * index + channel] = light * (upper * (1 - down) + lower * down);
      }
    }
  }
}
