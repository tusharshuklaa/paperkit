import { columnsFor } from './columns-for';
import { formatFixed } from './format-fixed';
import { formatMoment } from './format-moment';
import type { LineSpec } from './line-template-specs';
import type { ReceiptData } from './receipt-data';
import type { ReceiptRow } from './receipt-row';
import type { TemplateConfig } from './receipt-templates';
import { resolveBlank } from './resolve-blank';
import { textScales } from './text-scales';
import { wrapText } from './wrap-text';

export function buildLineRows(
  data: ReceiptData,
  config: TemplateConfig,
  spec: LineSpec,
): ReceiptRow[] {
  const { labels } = spec;
  const text = (value: string) => (config.upper ? value.toUpperCase() : value);
  const columns = columnsFor(config, data.paperSize);
  const rows: ReceiptRow[] = [];
  const pair = (label: string, value: string) =>
    rows.push({ kind: 'pair', label: text(label), value: text(value), mode: spec.mode });
  const optional = (label: string, value: string) => {
    if (value !== '') pair(label, value);
  };
  const blankable = (label: string, value: string, placeholder: 'entered' | 'available') => {
    const resolved = resolveBlank(value, config.blank, placeholder);
    if (resolved !== null) pair(label, resolved);
  };

  if (spec.logo && data.logo) rows.push({ kind: 'logo' });
  const thermal = config.font === 'thermal';
  for (const line of wrapText(
    text(data.stationName),
    thermal ? columns : columnsFor(config, data.paperSize, textScales.lg),
  )) {
    rows.push(
      thermal
        ? { kind: 'text', text: line, align: 'left' }
        : { kind: 'text', text: line, align: 'center', bold: true, size: 'lg' },
    );
  }
  for (const line of wrapText(text(data.address), columns)) {
    rows.push({ kind: 'text', text: line, align: thermal ? 'left' : 'center' });
  }
  optional(labels.tel, data.telNo);
  optional(labels.fccId, data.fccId);
  optional(labels.cst, data.cstNo);
  optional(labels.lst, data.lstNo);
  optional(labels.vat, data.vatNo);
  const separator: ReceiptRow = data.showSeparators
    ? { kind: 'rule', style: 'dash' }
    : { kind: 'space' };
  rows.push(separator);

  const moment = formatMoment(data.transactionAt, config);
  pair(data.receiptNoLabel, data.receiptNo);
  pair(labels.date, moment.date);
  pair(labels.time, moment.time);
  rows.push({ kind: 'space' });
  optional(labels.fip, data.fipNo);
  optional(labels.nozzle, data.nozzleNo);
  pair(labels.product, data.productName);
  optional(labels.density, data.density && `${data.density} ${spec.densityUnit}`);
  pair(labels.preset, data.presetType);
  pair(labels.rate, formatFixed(data.rate));
  pair(labels.volume, formatFixed(data.volume, Math.max(config.padWidth, data.volumeWidth)));
  pair(labels.amount, formatFixed(data.amount, config.padWidth));
  rows.push(separator);

  if (data.totalizers) {
    pair(labels.atot, data.totalizers.atot || '0.00');
    pair(labels.vtot, data.totalizers.vtot || '0.00');
  }
  blankable(labels.vehicle, data.vehicleNo, 'entered');
  blankable(labels.mobile, data.mobileNo, 'entered');
  blankable(labels.attendant, data.attendantId, 'available');
  blankable(labels.fccDate, data.fccDate, 'available');
  blankable(labels.fccTime, data.fccTime, 'available');
  if (rows.at(-1) !== separator) rows.push({ kind: 'space' });
  pair(labels.payment, data.payment);
  const printed = formatMoment(data.printedAt, config);
  pair(labels.printed, `${printed.date} ${printed.time}`);
  if (data.showSeparators || data.footer) rows.push(separator);

  for (const line of wrapText(text(data.footer), columns)) {
    rows.push({ kind: 'text', text: line, align: 'center' });
  }
  return rows;
}
