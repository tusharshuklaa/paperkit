import { buildEffectOps } from './build-effect-ops';
import { buildLineRows } from './build-line-rows';
import { columnsFor } from './columns-for';
import type { EffectOp } from './effect-op';
import { layoutTemplate5 } from './layout-template-5';
import { lineTemplateSpecs } from './line-template-specs';
import { paperSizes } from './paper-sizes';
import type { ReceiptData } from './receipt-data';
import type { ReceiptRow } from './receipt-row';
import { type TemplateConfig, receiptTemplates } from './receipt-templates';
import { wrapText } from './wrap-text';

const LOGO_HEIGHT_MM = 14;
const MM_PER_PT = 0.3528;
const VERTICAL_PADDING_MM = { roll: 5, sheet: 9 };

export type ReceiptLayout = {
  effects: EffectOp[];
  warped: boolean;
  rows: ReceiptRow[];
  rowHeightsMm: number[];
  logoHeightMm: number;
  config: TemplateConfig;
  widthMm: number;
  heightMm: number;
  paddingMm: number;
  verticalMm: number;
  labelWidthMm: number;
};

function rowHeightMm(row: ReceiptRow, config: TemplateConfig): number {
  const line = config.lineMm;
  switch (row.kind) {
    case 'text':
      if (row.greeting && config.font === 'thermal') return line * 1.65;
      return line * (row.size === 'xl' ? 1.9 : row.size === 'lg' ? 1.5 : 1);
    case 'pair':
      return line;
    case 'field':
      return line * 1.45;
    case 'rule':
      return line * 0.7;
    case 'space':
      return line * 0.8;
    case 'logo':
      return LOGO_HEIGHT_MM;
  }
}

// Width, in characters, of the label column that lines up the colons of colon-mode pairs.
function labelColumnsFor(rows: ReceiptRow[]): number {
  const labels = rows.flatMap((row) =>
    row.kind === 'pair' && row.mode === 'colon' ? [row.label.length] : [],
  );
  return labels.length ? Math.max(...labels) + 1 : 0;
}

export function layoutReceipt(data: ReceiptData): ReceiptLayout {
  const template = receiptTemplates[data.template];
  const config: TemplateConfig =
    data.companyId === 'iocl' && data.template === '1'
      ? {
          ...template,
          font: 'thermal',
          charWidthEm: 0.54,
          fontPt: data.paperSize === '58mm' ? 8.35 : 10,
        }
      : template;
  const rows =
    data.template === '5'
      ? layoutTemplate5(data)
      : buildLineRows(data, config, lineTemplateSpecs[data.template]);
  let headerIndex = rows[0]?.kind === 'logo' ? 1 : 0;
  for (const text of wrapText(data.greeting, columnsFor(config, data.paperSize))) {
    rows.splice(headerIndex++, 0, { kind: 'text', text, align: 'center', greeting: true });
  }
  if (data.duplicateCopy) {
    rows.splice(headerIndex, 0, { kind: 'text', text: 'Duplicate Receipt Copy', align: 'center' });
  }
  const paper = paperSizes[data.paperSize];
  const verticalMm = data.paperSize === 'a6' ? VERTICAL_PADDING_MM.sheet : VERTICAL_PADDING_MM.roll;
  const rowHeightsMm = rows.map((row) => rowHeightMm(row, config));
  const content = rowHeightsMm.reduce((sum, height) => sum + height, 0);
  const baseHeight = Math.max(paper.minHeightMm, Math.ceil((content + verticalMm * 2) * 10) / 10);
  if (data.extraTopMm) {
    rows.unshift({ kind: 'space' });
    rowHeightsMm.unshift(data.extraTopMm);
  }
  if (data.extraBottomMm) {
    rows.push({ kind: 'space' });
    rowHeightsMm.push(data.extraBottomMm);
  }
  const heightMm = baseHeight + data.extraTopMm + data.extraBottomMm;
  const charMm = config.fontPt * MM_PER_PT * config.charWidthEm;
  const labelWidthMm = labelColumnsFor(rows) * charMm;
  const effects = buildEffectOps(data.effects, data.effectSeed);
  return {
    effects,
    warped: effects.some((op) => op.type === 'crease'),
    rows,
    rowHeightsMm,
    logoHeightMm: LOGO_HEIGHT_MM,
    config,
    widthMm: paper.widthMm,
    heightMm,
    paddingMm: paper.paddingMm,
    verticalMm,
    labelWidthMm,
  };
}
