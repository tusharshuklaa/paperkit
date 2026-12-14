import { describe, expect, it } from 'bun:test';
import { receiptFileName } from '../lib/fuel-receipt/receipt-file-name';
import { filledValues } from './fixtures/filled-values';

describe('receiptFileName', () => {
  it('names the PDF by station, date and receipt number', () => {
    expect(receiptFileName(filledValues)).toBe(
      'fuel-receipt-shree-ganesh-fuels-2026-12-07-k4521.pdf',
    );
  });

  it('strips punctuation and path characters', () => {
    const name = receiptFileName({
      ...filledValues,
      stationName: '../A&B / Fuels!!',
      receiptNo: 'INV/09',
    });
    expect(name).toBe('fuel-receipt-a-b-fuels-2026-12-07-inv-09.pdf');
  });

  it('falls back when the station or receipt number has no usable characters', () => {
    expect(receiptFileName({ ...filledValues, stationName: '***', receiptNo: '' })).toBe(
      'fuel-receipt-station-2026-12-07-receipt.pdf',
    );
  });
});
