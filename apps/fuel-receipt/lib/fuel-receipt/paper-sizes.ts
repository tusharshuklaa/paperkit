import type { FormValues } from './form-schema';

export type PaperSizeId = FormValues['paperSize'];

export const paperSizes: Record<
  PaperSizeId,
  { label: string; widthMm: number; minHeightMm: number; paddingMm: number }
> = {
  '80mm': { label: '80 mm', widthMm: 80, minHeightMm: 0, paddingMm: 4 },
  '58mm': { label: '58 mm', widthMm: 58, minHeightMm: 0, paddingMm: 4 },
  '76mm': { label: '76 mm', widthMm: 76, minHeightMm: 0, paddingMm: 4 },
  a6: { label: 'A6', widthMm: 105, minHeightMm: 148, paddingMm: 8 },
};
