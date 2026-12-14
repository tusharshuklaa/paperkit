import { type PaperSizeId, paperSizes } from './paper-sizes';
import type { TemplateConfig } from './receipt-templates';

const MM_PER_PT = 0.3528;

// Text columns that fit between the paper margins; scale > 1 for larger type.
export function columnsFor(config: TemplateConfig, paperSize: PaperSizeId, scale = 1): number {
  const { widthMm, paddingMm } = paperSizes[paperSize];
  const charMm = config.fontPt * scale * MM_PER_PT * config.charWidthEm;
  return Math.max(8, Math.floor((widthMm - 2 * paddingMm) / charMm));
}
