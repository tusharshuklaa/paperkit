import { readFile } from 'node:fs/promises';
import { dirname, join, sep } from 'node:path';
import { type Download, expect } from '@playwright/test';

export type PdfPage = { widthPt: number; heightPt: number; text: string; images: number };

export async function readPdf(source: Download | Buffer): Promise<PdfPage[]> {
  const bytes = Buffer.isBuffer(source) ? source : await readFile(await source.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: false,
    standardFontDataUrl:
      join(dirname(require.resolve('pdfjs-dist/package.json')), 'standard_fonts') + sep,
  });
  try {
    const pdf = await task.promise;
    const pages: PdfPage[] = [];
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent({ disableNormalization: true });
      const { fnArray } = await page.getOperatorList();
      pages.push({
        widthPt: page.view[2] - page.view[0],
        heightPt: page.view[3] - page.view[1],
        text: items.map((item) => ('str' in item ? item.str : '')).join(''),
        images: fnArray.filter(
          (op) => op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject,
        ).length,
      });
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
