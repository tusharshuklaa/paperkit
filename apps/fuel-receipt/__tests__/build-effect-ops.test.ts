import { describe, expect, it } from 'bun:test';
import { buildEffectOps } from '../lib/fuel-receipt/build-effect-ops';
import { createDefaultValues } from '../lib/fuel-receipt/create-default-values';
import { seededRandom } from '../lib/fuel-receipt/seeded-random';

const base = createDefaultValues(new Date(2026, 11, 7, 14, 5)).effects;
const only = (name: keyof typeof base, intensity: 'light' | 'medium' | 'heavy' = 'medium') => ({
  ...base,
  [name]: { on: true, intensity },
});

describe('seededRandom', () => {
  it('repeats for a seed and differs between seeds', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const draw = (random: () => number) => [random(), random(), random()];
    expect(draw(a)).toEqual(draw(b));
    expect(draw(seededRandom(8))).not.toEqual(draw(seededRandom(7)));
  });

  it('stays within [0, 1)', () => {
    const random = seededRandom(123);
    for (let i = 0; i < 1000; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('buildEffectOps', () => {
  it('uses a shuffled seed only for its own effect and keeps legacy seeds elsewhere', () => {
    const fold = only('fold');
    const crumple = only('crumple');
    const shuffled = { ...crumple, fold: { ...fold.fold, seed: 0 } };
    expect(buildEffectOps(shuffled, 9)).toEqual([
      ...buildEffectOps(fold, 0),
      ...buildEffectOps(crumple, 9),
    ]);
  });

  it('draws nothing when every effect is off', () => {
    expect(buildEffectOps(base, 1)).toEqual([]);
  });

  it.each(['fold', 'crumple', 'fade', 'streak', 'smudge'] as const)(
    'repeats %s until shuffle',
    (name: keyof typeof base) => {
      const effects = only(name);
      expect(buildEffectOps(effects, 5)).toEqual(buildEffectOps(effects, 5));
      expect(buildEffectOps(effects, 5)).not.toEqual(buildEffectOps(effects, 6));
    },
  );

  it('keeps even heavy folds faint, tilted and continuous across both edges', () => {
    for (const mark of buildEffectOps(only('fold', 'heavy'), 12)) {
      if (mark.type !== 'crease') throw new Error('Expected a crease');
      expect(mark.tapered).toBe(false);
      expect([mark.x1, mark.x2]).toEqual([0, 1]);
      expect(Math.abs(mark.y2 - mark.y1)).toBeGreaterThan(0.02);
      expect(mark.alpha).toBeLessThan(0.2);
    }
  });

  it('branches tapered crumple ridges from shared points', () => {
    const ridges = buildEffectOps(only('crumple'), 7).filter((mark) => mark.type === 'crease');
    const origins = new Set(ridges.map((mark) => `${mark.x1}:${mark.y1}`));
    expect(origins.size).toBeGreaterThan(1);
    expect(ridges.length).toBeGreaterThan(origins.size);
    expect(ridges.some((mark) => origins.has(`${mark.x2}:${mark.y2}`))).toBe(true);
    expect(ridges.every((mark) => mark.tapered)).toBe(true);
  });

  it('changes fade strength without moving the grain', () => {
    const [light] = buildEffectOps(only('fade', 'light'), 8);
    const [heavy] = buildEffectOps(only('fade', 'heavy'), 8);
    if (light?.type !== 'fade' || heavy?.type !== 'fade') throw new Error('Expected grain');
    expect(light.seed).toBe(heavy.seed);
    expect(heavy.alpha).toBeGreaterThan(light.alpha);
  });

  it('breaks a streak into separated segments of varying width and strength', () => {
    const segments = buildEffectOps(only('streak', 'light'), 4).filter(
      (mark) => mark.type === 'streak',
    );
    expect(new Set(segments.map((mark) => mark.width)).size).toBeGreaterThan(1);
    expect(new Set(segments.map((mark) => mark.alpha)).size).toBeGreaterThan(1);
    for (const [index, mark] of segments.entries()) {
      expect(mark.y1).toBeGreaterThan(segments[index - 1]?.y2 ?? -1);
    }
  });

  it('layers differently shaded ellipses within a single smudge', () => {
    const patches = buildEffectOps(only('smudge', 'light'), 6).filter(
      (mark) => mark.type === 'blob',
    );
    expect(new Set(patches.map((mark) => mark.alpha)).size).toBeGreaterThan(1);
    expect(patches.every((mark) => mark.aspect < 1)).toBe(true);
  });

  it('draws more marks as intensity rises', () => {
    for (const name of ['fold', 'crumple', 'streak', 'smudge'] as const) {
      const count = (intensity: 'light' | 'medium' | 'heavy') =>
        buildEffectOps(only(name, intensity), 3).length;
      expect(count('light')).toBeLessThan(count('heavy'));
    }
  });

  it('combines effects without moving the marks of each', () => {
    const crumple = buildEffectOps(only('crumple'), 9);
    const both = buildEffectOps({ ...only('crumple'), fold: { on: true, intensity: 'medium' } }, 9);
    expect(both).toEqual(expect.arrayContaining(crumple));
    expect(both.length).toBeGreaterThan(crumple.length);
  });

  it('keeps every coordinate finite', () => {
    const all = Object.fromEntries(
      Object.keys(base).map((name) => [name, { on: true, intensity: 'heavy' }]),
    ) as typeof base;
    for (const op of buildEffectOps(all, 42)) {
      for (const value of Object.values(op)) {
        if (typeof value === 'number') expect(Number.isFinite(value)).toBe(true);
      }
    }
  });
});
