import type { EffectOp } from './effect-op';
import type { FormValues } from './form-schema';
import { seededRandom } from './seeded-random';

type Effects = FormValues['effects'];
type Intensity = Effects['fold']['intensity'];

const level = (intensity: Intensity) => ({ light: 0, medium: 1, heavy: 2 })[intensity];
const names = ['fold', 'crumple', 'fade', 'streak', 'smudge'] as const;

type Builder = (random: () => number, intensity: Intensity) => EffectOp[];

const builders: Record<(typeof names)[number], Builder> = {
  fold: (random, intensity) =>
    Array.from({ length: level(intensity) + 1 }, (_, index) => {
      const center = (index + 0.3 + random() * 0.4) / (level(intensity) + 1);
      const tilt = (random() < 0.5 ? -1 : 1) * (0.04 + random() * 0.05);
      return {
        type: 'crease',
        tapered: false,
        x1: 0,
        y1: center - tilt,
        x2: 1,
        y2: center + tilt,
        width: 0.025 + random() * 0.018,
        alpha: 0.09 + level(intensity) * 0.035,
      };
    }),

  crumple: (random, intensity) =>
    Array.from({ length: 14 + 16 * level(intensity) }, () => {
      let x1 = random();
      let y1 = random();
      let angle = random() * Math.PI * 2;
      return Array.from({ length: 3 + Math.floor(random() * 3) }, (_, index) => {
        angle += index === 1 ? 1.6 + random() * 1.6 : (random() - 0.5) * 1.9;
        const length = 0.045 + random() * 0.21;
        const ridge = {
          type: 'crease',
          tapered: true,
          valley: index % 2 === 1,
          x1,
          y1,
          x2: x1 + Math.cos(angle) * length,
          y2: y1 + Math.sin(angle) * length * 0.55,
          width: 0.012 + random() * 0.035,
          alpha: 0.035 + random() * 0.085,
        } satisfies EffectOp;
        if (index > 0) {
          x1 = ridge.x2;
          y1 = ridge.y2;
        }
        return ridge;
      });
    }).flat(),

  fade: (random, intensity) => [
    { type: 'fade', seed: Math.floor(random() * 2 ** 32), alpha: 0.4 + level(intensity) * 0.24 },
  ],

  streak: (random, intensity) =>
    Array.from({ length: 2 ** level(intensity) }, () => {
      const track = 0.08 + random() * 0.84;
      const marks: EffectOp[] = [];
      for (let top = random() * 0.06; top < 1; ) {
        const bottom = Math.min(1, top + 0.018 + random() * 0.18);
        const offset = () => track + (random() - 0.5) * 0.008;
        marks.push({
          type: 'streak',
          tapered: true,
          x1: offset(),
          x2: offset(),
          y1: top,
          y2: bottom,
          width: 0.004 + random() * 0.012,
          alpha: 0.35 + random() * 0.55,
        });
        top = bottom + random() * 0.045;
      }
      return marks;
    }).flat(),

  smudge: (random, intensity) =>
    Array.from({ length: level(intensity) + 1 }, () => {
      const centerX = 0.12 + random() * 0.76;
      const centerY = 0.1 + random() * 0.8;
      const angle = (random() - 0.5) * 1.4;
      return Array.from(
        { length: 9 },
        () =>
          ({
            type: 'blob',
            x: centerX + (random() - 0.5) * 0.16,
            y: centerY + (random() - 0.5) * 0.05,
            radius: 0.04 + random() * 0.14,
            aspect: 0.18 + random() * 0.55,
            angle: angle + (random() - 0.5) * 0.4,
            alpha: (0.04 + random() * 0.08) * (1 + level(intensity) * 0.35),
          }) satisfies EffectOp,
      );
    }).flat(),
};

// Each effect draws from its own stream, so toggling one never moves the marks of another.
export function buildEffectOps(effects: Effects, seed: number): EffectOp[] {
  return names.flatMap((name, index) => {
    const { on, intensity, seed: effectSeed = seed } = effects[name];
    return on ? builders[name](seededRandom(effectSeed * 31 + index * 7919 + 1), intensity) : [];
  });
}
