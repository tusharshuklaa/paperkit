import type { FormValues } from './form-schema';

const slug = (text: string, fallback: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || fallback;

export function receiptFileName(
  values: Pick<FormValues, 'stationName' | 'date' | 'receiptNo'>,
): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(values.date) ? values.date : 'undated';
  return `fuel-receipt-${slug(values.stationName, 'station')}-${date}-${slug(values.receiptNo, 'receipt')}.pdf`;
}
