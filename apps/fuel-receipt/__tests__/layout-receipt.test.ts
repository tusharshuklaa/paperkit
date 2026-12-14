import { describe, expect, it } from 'bun:test';
import { formSchema } from '../lib/fuel-receipt/form-schema';
import { layoutReceipt } from '../lib/fuel-receipt/layout-receipt';
import { receiptDataFromForm } from '../lib/fuel-receipt/receipt-data';
import type { ReceiptRow } from '../lib/fuel-receipt/receipt-row';
import { receiptTemplates } from '../lib/fuel-receipt/receipt-templates';
import { filledValues } from './fixtures/filled-values';

const layoutFor = (overrides: Record<string, unknown> = {}) =>
  layoutReceipt(receiptDataFromForm({ ...filledValues, ...overrides } as typeof filledValues));

const lineText = (row: ReceiptRow) =>
  row.kind === 'pair' || row.kind === 'field'
    ? `${row.label}|${row.value}`
    : row.kind === 'text'
      ? row.text
      : row.kind;

const lines = (overrides: Record<string, unknown> = {}) => layoutFor(overrides).rows.map(lineText);

describe('receiptDataFromForm', () => {
  it('derives volume from amount and uppercases the vehicle number', () => {
    const data = receiptDataFromForm(filledValues);
    expect(data.volume).toBe(5.09);
    expect(data.amount).toBe(500);
    expect(data.vehicleNo).toBe('DL 3C AB 1234');
    expect(data.mobileNo).toBe('98765 43210');
  });

  it('defaults Printed on to the transaction time plus one minute', () => {
    const data = receiptDataFromForm(filledValues);
    expect(data.printedAt).toEqual(new Date(2026, 11, 7, 14, 6));
    const edited = receiptDataFromForm({ ...filledValues, printedOn: '2026-12-07T15:30' });
    expect(edited.printedAt).toEqual(new Date(2026, 11, 7, 15, 30));
  });

  it('uses the display name instead of the product when set', () => {
    expect(receiptDataFromForm({ ...filledValues, productName: 'XP95' }).productName).toBe('XP95');
    expect(receiptDataFromForm({ ...filledValues, product: 'diesel' }).productName).toBe('Diesel');
  });
});

describe('volume preset', () => {
  it('keeps entered padding for output while calculating with numeric litres', () => {
    const values = formSchema.parse({
      ...filledValues,
      presetType: 'volume',
      volume: '00046.72',
      rate: '100',
    });
    expect(values.volume).toBe('00046.72');
    const data = receiptDataFromForm(values);
    expect(data).toMatchObject({ volume: 46.72, amount: 4672 });
    for (const template of ['1', '2', '3', '4', '5'] as const) {
      const paperSize = receiptTemplates[template].defaultPaper;
      const { rows } = layoutFor({ ...values, template, paperSize });
      expect(rows.map(lineText).join('\n')).toContain('|00046.72');
      expect(rows.some((row) => row.kind === 'pair' && row.bold)).toBe(false);
      expect(rows.map(lineText)).toContain('space');
    }
    expect(receiptDataFromForm({ ...values, volume: '46.72' }).volumeWidth).toBe(0);
    expect(receiptDataFromForm({ ...values, presetType: 'amount' }).volumeWidth).toBe(0);
  });
});

describe('layoutReceipt', () => {
  it('rejects invalid paper lengths without distorting the live preview', () => {
    const lengths = { extraTopMm: -1, extraBottomMm: 101 };
    expect(formSchema.safeParse({ ...filledValues, ...lengths }).success).toBe(false);
    expect(layoutFor(lengths).heightMm).toBe(layoutFor().heightMm);
  });

  it('never prints NaN or undefined for empty numbers or an impossible date', () => {
    for (const template of ['1', '2', '3', '4', '5'] as const) {
      const paperSize = receiptTemplates[template].defaultPaper;
      const text = lines({
        template,
        paperSize,
        amount: '',
        rate: '',
        date: 'nope',
        time: '',
      }).join('\n');
      expect(text).not.toMatch(/NaN|undefined|Invalid/);
    }
  });

  it('T1 prints Not Entered / Not Available for blank customer and ops fields', () => {
    const text = lines({ template: '1', vehicleNo: '', mobileNo: '', attendantId: '' });
    expect(text).toContain('Vehicle No.|Not Entered');
    expect(text).toContain('Mobile No.|Not Entered');
    expect(text).toContain('Attendant ID|Not Available');
    expect(text).toContain('FCC Date|Not Available');
  });

  it('T2 is uppercase and zero-pads volume and amount', () => {
    const text = lines({ template: '2', vehicleNo: '' });
    expect(text).toContain('VOLUME(LTR)|0005.09');
    expect(text).toContain('AMOUNT(RS)|0500.00');
    expect(text).toContain('VEHICLE NO.|NOT ENTERED');
    expect(text).toContain('DATE|07/12/26');
  });

  it('T3 puts values on the right and drops blank lines', () => {
    const rows = layoutFor({ template: '3', vehicleNo: '', mobileNo: '' }).rows;
    expect(rows.find((row) => row.kind === 'pair')).toMatchObject({ mode: 'split' });
    expect(rows.map(lineText).join('\n')).not.toMatch(/Vehicle|Mobile|Not Entered/);
  });

  it('T4 uses 12h time and has no logo', () => {
    const text = lines({ template: '4', paperSize: '76mm' });
    expect(text).toContain('TIME|02:05 PM');
    expect(text).not.toContain('logo');
  });

  it('T5 keeps blank handwritten fields empty and fits on A6', () => {
    const layout = layoutFor({ template: '5', paperSize: 'a6', vehicleNo: '', mobileNo: '' });
    expect(layout.rows).toContainEqual({ kind: 'field', label: 'Vehicle No.', value: '' });
    expect(layout.widthMm).toBe(105);
    expect(layout.heightMm).toBe(148);
  });

  it('omits the density and totalizer lines unless they are filled or enabled', () => {
    expect(lines({ density: '' }).join('\n')).not.toContain('Density');
    expect(lines({ showTotalizers: false }).join('\n')).not.toContain('Atot');
    expect(lines({ showTotalizers: true, atot: '1234.5' })).toContain('Atot|1234.5');
  });

  it('defaults IOCL to the greeting alone and keeps other companies on template defaults', () => {
    const { rows } = layoutFor();
    expect(rows[1]).toMatchObject({ kind: 'text', text: 'Welcomes You', greeting: true });
    expect(rows.map(lineText).join('\n')).not.toMatch(/Duplicate Receipt Copy|rule|Thank you/);
    expect(lines({ showSeparators: true })).toContain('rule');
    expect(lines({ showTemplateFooter: true })).toContain('Thank you. Visit again.');
    expect(lines({ footer: 'Drive safe' })).toContain('Drive safe');
    const other = lines({ companyId: 'bpcl' });
    expect(other).toContain('Welcome to');
    expect(other).toContain('rule');
    expect(other).toContain('Thank you. Visit again.');
  });

  it('keeps the copy label directly below the greeting and preserves address lines', () => {
    for (const template of ['1', '5'] as const) {
      const options = { template, paperSize: receiptTemplates[template].defaultPaper };
      const text = lines({
        ...options,
        greeting: 'Hello',
        duplicateCopy: true,
        address: 'SEC-21A\r\n\nNOIDA',
      });
      expect(text.slice(text.indexOf('Hello'), text.indexOf('Hello') + 6)).toEqual([
        'Hello',
        'Duplicate Receipt Copy',
        filledValues.stationName,
        'SEC-21A',
        '',
        'NOIDA',
      ]);
      expect(lines({ ...options, greeting: '' })).not.toContain('Welcomes You');
      const extended = layoutFor({ ...options, extraTopMm: 8, extraBottomMm: 3 });
      expect(extended.heightMm).toBeCloseTo(layoutFor(options).heightMm + 11);
      expect(extended.rowHeightsMm[0]).toBe(8);
      expect(extended.rowHeightsMm.at(-1)).toBe(3);
    }
  });

  it('sizes roll height to content and keeps width at the paper size', () => {
    const address = 'PLOT 12, RING ROAD, LAJPAT NAGAR, NEW DELHI 110024 NEAR METRO STN';
    const wide = layoutFor({ paperSize: '80mm', address });
    const narrow = layoutFor({ paperSize: '58mm', address });
    expect(wide.widthMm).toBe(80);
    expect(narrow.widthMm).toBe(58);
    expect(narrow.heightMm).toBeGreaterThan(wide.heightMm);
    const longer = layoutFor({ address: `${address} ${address}` });
    expect(longer.heightMm).toBeGreaterThan(wide.heightMm);
  });
});
