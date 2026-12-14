import type { EffectOp } from './effect-op';
import { seededRandom } from './seeded-random';

export function creaseOffset(ops: EffectOp[], width: number, height: number) {
  const horizontal = new Float32Array(width * height);
  const vertical = new Float32Array(width * height);
  const elevation = new Float32Array(width * height);
  for (const op of ops) {
    if (op.type !== 'crease') continue;
    const startX = op.x1 * width;
    const startY = op.y1 * height;
    const dx = (op.x2 - op.x1) * width;
    const dy = (op.y2 - op.y1) * height;
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const normalX = -dy / length;
    const normalY = dx / length;
    const radius = op.tapered
      ? Math.min(op.width * width * 2.3, length * 0.55)
      : op.width * width * 2.5;
    const peak = Math.sqrt(2 * op.alpha) * (op.valley ? -1 : 1);
    const random = seededRandom(Math.round((op.x1 + op.y1) * 1e6));
    const segments = Math.max(3, Math.ceil(length / (width * 0.04)));
    const bends = Array.from({ length: segments + 1 }, () => random() - 0.5);
    const left = Math.max(0, Math.floor(startX + Math.min(0, dx) - radius));
    const right = Math.min(width, startX + Math.max(0, dx) + radius);
    const top = Math.max(0, Math.floor(startY + Math.min(0, dy) - radius));
    const bottom = Math.min(height, startY + Math.max(0, dy) + radius);
    for (let row = top; row < bottom; row++) {
      for (let col = left; col < right; col++) {
        const across = col - startX;
        const down = row - startY;
        const along = (across * normalY - down * normalX) / length;
        if (op.tapered && (along <= 0 || along >= 1)) continue;
        const normal = across * normalX + down * normalY;
        if (Math.abs(normal) >= radius) continue;
        const position = Math.max(0, Math.min(1, along)) * segments;
        const section = Math.floor(position);
        const start = bends[section] ?? 0;
        const bend = start + ((bends[section + 1] ?? start) - start) * (position - section);
        const taper = op.tapered ? 4 * along * (1 - along) : 1;
        const spread = radius * taper * (0.9 + 0.2 * bend);
        const distance = normal - spread * bend * (op.tapered ? 0.21 : 0.065);
        if (Math.abs(distance) >= spread) continue;
        const profile = (1 - Math.abs(distance) / spread) ** 2;
        const slope = peak * taper;
        const lift = (spread / 2) * slope * profile;
        const contraction = distance * ((slope * slope) / 2) * profile;
        const index = row * width + col;
        elevation[index] = (elevation[index] ?? 0) + lift;
        horizontal[index] = (horizontal[index] ?? 0) - normalX * contraction - 0.2 * lift;
        vertical[index] = (vertical[index] ?? 0) - normalY * contraction + 0.32 * lift;
      }
    }
  }
  return { horizontal, vertical, elevation };
}
