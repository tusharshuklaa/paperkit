// Coordinates are fractions of the receipt width (x) and height (y); widths are fractions of the width.
export type EffectOp =
  | ((
      | { type: 'crease'; tapered: boolean; valley?: boolean }
      | { type: 'streak'; tapered: true }
    ) & {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      width: number;
      alpha: number;
    })
  | { type: 'fade'; seed: number; alpha: number }
  | {
      type: 'blob';
      x: number;
      y: number;
      radius: number;
      aspect: number;
      angle: number;
      alpha: number;
    };
