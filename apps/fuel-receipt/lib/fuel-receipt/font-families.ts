import type { FontKey } from './receipt-templates';

// Same family names are registered for the PDF and loaded by @fontsource CSS for the preview.
export const fontFamilies: Record<FontKey, string> = {
  thermal: 'Share Tech Mono',
  condensed: 'Roboto Condensed',
  mono: 'Courier Prime',
  dot: 'Doto',
  hand: 'Caveat',
};
