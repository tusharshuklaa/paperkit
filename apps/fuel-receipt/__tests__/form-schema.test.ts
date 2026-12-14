import { describe, expect, it } from 'bun:test';
import { createDefaultValues } from '../lib/fuel-receipt/create-default-values';
import { formSchema } from '../lib/fuel-receipt/form-schema';
import { filledValues } from './fixtures/filled-values';

const issuesFor = (values: unknown) => {
  const result = formSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('createDefaultValues', () => {
  it('starts on Petrol, Amount preset, T1, fresh thermal, 80 mm, effects off', () => {
    const values = createDefaultValues(new Date(2026, 11, 7, 14, 5));
    expect(values).toMatchObject({
      product: 'petrol',
      presetType: 'amount',
      template: '1',
      paperStyle: 'fresh',
      paperSize: '80mm',
      date: '2026-12-07',
      time: '14:05',
      stationName: '',
    });
    expect(Object.values(values.effects).some((effect) => effect.on)).toBe(false);
  });
});

describe('formSchema', () => {
  it('accepts a filled receipt', () => {
    expect(issuesFor(filledValues)).toEqual([]);
  });

  it('requires station name, address, receipt number, rate and amount', () => {
    const blank = createDefaultValues(new Date(2026, 11, 7, 14, 5));
    expect(issuesFor(blank).sort()).toEqual([
      'address',
      'amount',
      'rate',
      'receiptNo',
      'stationName',
    ]);
  });

  it('requires volume, not amount, when the preset is volume', () => {
    const volumePreset = { ...filledValues, presetType: 'volume' as const, volume: '' };
    expect(issuesFor(volumePreset)).toEqual(['volume']);
  });

  it('rejects zero or non-numeric rate and amount', () => {
    expect(issuesFor({ ...filledValues, rate: '0' })).toEqual(['rate']);
    expect(issuesFor({ ...filledValues, amount: 'abc' })).toEqual(['amount']);
  });

  it('allows volume up to 9999.99 and rejects more', () => {
    const volume = (value: string) => ({
      ...filledValues,
      presetType: 'volume' as const,
      volume: value,
    });
    expect(issuesFor(volume('9999.99'))).toEqual([]);
    expect(issuesFor(volume('10000'))).toEqual(['volume']);
    expect(issuesFor({ ...filledValues, amount: '1000000', rate: '100' })).toEqual(['amount']);
  });

  it('accepts a 10-digit mobile with spaces, rejects other lengths', () => {
    expect(issuesFor({ ...filledValues, mobileNo: '98765 43210' })).toEqual([]);
    expect(issuesFor({ ...filledValues, mobileNo: '98765 4321' })).toEqual(['mobileNo']);
    expect(issuesFor({ ...filledValues, mobileNo: '' })).toEqual([]);
  });

  it('checks density against 710-860 kg/m3 when entered', () => {
    expect(issuesFor({ ...filledValues, density: '745.3' })).toEqual([]);
    expect(issuesFor({ ...filledValues, density: '' })).toEqual([]);
    expect(issuesFor({ ...filledValues, density: '700' })).toEqual(['density']);
    expect(issuesFor({ ...filledValues, density: '900' })).toEqual(['density']);
  });

  it('accepts any real date including the future, rejects impossible dates', () => {
    expect(issuesFor({ ...filledValues, date: '2099-01-01' })).toEqual([]);
    expect(issuesFor({ ...filledValues, date: '2026-02-30' })).toEqual(['date']);
    expect(issuesFor({ ...filledValues, time: '25:00' })).toEqual(['time']);
  });
});
