import { Font } from '@react-pdf/renderer';
import { fontFamilies } from './font-families';

// Bundled via new URL, not public/: apps/web embeds this package. react-pdf reads TTF/WOFF, not WOFF2.
const sources = {
  [fontFamilies.thermal]: [
    new URL(
      '@fontsource/share-tech-mono/files/share-tech-mono-latin-400-normal.woff',
      import.meta.url,
    ).href,
  ],
  [fontFamilies.condensed]: [
    new URL(
      '@fontsource/roboto-condensed/files/roboto-condensed-latin-400-normal.woff',
      import.meta.url,
    ).href,
    new URL(
      '@fontsource/roboto-condensed/files/roboto-condensed-latin-700-normal.woff',
      import.meta.url,
    ).href,
  ],
  [fontFamilies.mono]: [
    new URL('@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff', import.meta.url)
      .href,
    new URL('@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff', import.meta.url)
      .href,
  ],
  [fontFamilies.dot]: [
    new URL('@fontsource/doto/files/doto-latin-400-normal.woff', import.meta.url).href,
    new URL('@fontsource/doto/files/doto-latin-700-normal.woff', import.meta.url).href,
  ],
  [fontFamilies.hand]: [
    new URL('@fontsource/caveat/files/caveat-latin-400-normal.woff', import.meta.url).href,
    new URL('@fontsource/caveat/files/caveat-latin-700-normal.woff', import.meta.url).href,
  ],
};

let registered = false;

export function registerPdfFonts(): void {
  if (registered) return;
  registered = true;
  for (const [family, [regular, bold]] of Object.entries(sources)) {
    Font.register({
      family,
      fonts: [
        { src: regular as string, fontWeight: 400 },
        ...(bold ? [{ src: bold, fontWeight: 700 }] : []),
      ],
    });
  }
  // Wrapped lines are decided by the layout; hyphenating would change a fixed-height row.
  Font.registerHyphenationCallback((word) => [word]);
}
