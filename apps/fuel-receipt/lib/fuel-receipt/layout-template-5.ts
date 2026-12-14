import { columnsFor } from './columns-for';
import { formatFixed } from './format-fixed';
import { formatMoment } from './format-moment';
import type { ReceiptData } from './receipt-data';
import type { ReceiptRow } from './receipt-row';
import { receiptTemplates } from './receipt-templates';
import { resolveBlank } from './resolve-blank';
import { textScales } from './text-scales';
import { wrapText } from './wrap-text';

const config = receiptTemplates['5'];

export function layoutTemplate5(data: ReceiptData): ReceiptRow[] {
  const columns = columnsFor(config, data.paperSize);
  const rows: ReceiptRow[] = [];
  const field = (label: string, value: string) => rows.push({ kind: 'field', label, value });
  const blankable = (label: string, value: string) => {
    const resolved = resolveBlank(value, config.blank, 'entered');
    if (resolved !== null) field(label, resolved);
  };

  for (const line of wrapText(
    data.stationName,
    columnsFor(config, data.paperSize, textScales.xl),
  )) {
    rows.push({ kind: 'text', text: line, align: 'center', bold: true, size: 'xl' });
  }
  for (const line of wrapText(data.address, columns)) {
    rows.push({ kind: 'text', text: line, align: 'center' });
  }
  const ids = [
    data.telNo && `Tel. ${data.telNo}`,
    data.vatNo && `VAT ${data.vatNo}`,
    data.lstNo && `LST ${data.lstNo}`,
    data.cstNo && `CST ${data.cstNo}`,
  ].filter(Boolean);
  for (const line of wrapText(ids.join('  '), columns)) {
    rows.push({ kind: 'text', text: line, align: 'center' });
  }
  rows.push({ kind: 'rule', style: 'double' });
  rows.push({ kind: 'text', text: 'CASH MEMO', align: 'center', bold: true, size: 'lg' });

  const moment = formatMoment(data.transactionAt, config);
  field(data.receiptNoLabel, data.receiptNo);
  field('Date', `${moment.date}  ${moment.time}`);
  blankable('Vehicle No.', data.vehicleNo);
  blankable('Mobile No.', data.mobileNo);
  rows.push({ kind: 'space' });
  field('Product', data.productName);
  field('Rate (Rs/Ltr)', formatFixed(data.rate));
  field('Quantity (Ltrs)', formatFixed(data.volume, data.volumeWidth));
  field('Amount (Rs)', formatFixed(data.amount));
  field('Payment', data.payment);
  rows.push({ kind: 'space' });
  rows.push({ kind: 'text', text: `For ${data.stationName}`, align: 'right', bold: true });
  rows.push({ kind: 'text', text: 'Authorised Signatory', align: 'right' });
  rows.push({ kind: 'rule', style: 'solid' });
  for (const line of wrapText(data.footer, columns)) {
    rows.push({ kind: 'text', text: line, align: 'center' });
  }
  return rows;
}
