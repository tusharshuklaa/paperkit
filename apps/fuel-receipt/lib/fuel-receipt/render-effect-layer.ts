import { drawReceipt } from './draw-receipt';
import type { ReceiptLayout } from './layout-receipt';
import { paperStyles } from './paper-styles';
import type { ReceiptData } from './receipt-data';
import { seededRandom } from './seeded-random';
import { warpReceipt } from './warp-receipt';

const colors = { ink: '40, 35, 30', light: '255, 255, 255' } as const;

export async function renderEffectLayer(layout: ReceiptLayout, data: ReceiptData) {
  const { effects: ops, widthMm, heightMm, warped } = layout;
  if (ops.length === 0 || typeof document === 'undefined') return null;
  const { paper } = paperStyles[data.paperStyle];
  const pixelsPerMm = warped ? 10 : 6;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(widthMm * pixelsPerMm);
  canvas.height = Math.round(heightMm * pixelsPerMm);
  const context = canvas.getContext('2d');
  if (!context) return null;
  const { width, height } = canvas;
  if (warped) {
    await drawReceipt(context, layout, data);
    const image = context.getImageData(0, 0, width, height);
    warpReceipt(image, ops);
    context.putImageData(image, 0, 0);
  }
  for (const op of ops) {
    if (op.type === 'crease') continue;
    context.save();
    context.globalAlpha = op.alpha;
    if (op.type === 'fade') {
      const random = seededRandom(op.seed);
      const tile = document.createElement('canvas');
      tile.width = 113;
      tile.height = 127;
      const grain = tile.getContext('2d');
      if (!grain) return null;
      grain.fillStyle = paper;
      grain.fillRect(0, 0, tile.width, tile.height);
      const pixels = grain.getImageData(0, 0, tile.width, tile.height);
      for (let offset = 3; offset < pixels.data.length; offset += 4) {
        pixels.data[offset] = 30 + random() * 225;
      }
      grain.putImageData(pixels, 0, 0);
      const pattern = context.createPattern(tile, 'repeat');
      if (!pattern) return null;
      context.fillStyle = pattern;
      let strength = random();
      for (let row = 0; row < height; row++) {
        strength = Math.min(1, Math.max(0, strength + (random() - 0.5) * 0.18));
        context.globalAlpha = op.alpha * (0.35 + strength * 0.65);
        context.fillRect(0, row, width, 1);
      }
    } else if (op.type === 'blob') {
      const radius = op.radius * width;
      context.translate(op.x * width, op.y * height);
      context.rotate(op.angle);
      context.scale(1, op.aspect);
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, `rgba(${colors.ink}, 1)`);
      gradient.addColorStop(1, `rgba(${colors.ink}, 0)`);
      context.fillStyle = gradient;
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
    } else {
      const dx = (op.x2 - op.x1) * width;
      const dy = (op.y2 - op.y1) * height;
      const length = Math.hypot(dx, dy);
      const half = (op.width * width) / 2;
      context.translate(op.x1 * width, op.y1 * height);
      context.rotate(Math.atan2(dy, dx));
      const gradient = context.createLinearGradient(0, -half, 0, half);
      gradient.addColorStop(0, `rgba(${colors.ink}, 0)`);
      gradient.addColorStop(0.4, `rgba(${colors.ink}, 0.55)`);
      gradient.addColorStop(0.54, paper);
      gradient.addColorStop(1, `rgba(${colors.light}, 0)`);
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(0, 0);
      context.bezierCurveTo(length * 0.08, -half, length * 0.8, -half, length, 0);
      context.bezierCurveTo(length * 0.92, half, length * 0.12, half, 0, 0);
      context.fill();
    }
    context.restore();
  }
  if (ops.some((op) => op.type === 'crease' && !op.tapered)) {
    const corner = 4 * pixelsPerMm;
    context.translate(width, height);
    context.beginPath();
    context.moveTo(-corner, 0);
    context.lineTo(0, -corner);
    context.lineTo(0, 0);
    context.fillStyle = '#fff';
    context.fill();
    context.beginPath();
    context.moveTo(-corner, 0);
    context.lineTo(-corner * 1.25, -corner * 1.1);
    context.lineTo(0, -corner);
    const curl = context.createLinearGradient(-corner, -corner, -corner / 2, -corner / 2);
    curl.addColorStop(0, paper);
    curl.addColorStop(0.85, '#d5d4cf');
    curl.addColorStop(1, '#fafaf8');
    context.fillStyle = curl;
    context.shadowColor = 'rgba(0,0,0,0.28)';
    context.shadowBlur = 5;
    context.fill();
  }
  return warped ? canvas.toDataURL('image/jpeg', 0.96) : canvas.toDataURL('image/png');
}
