import { describe, expect, it } from 'bun:test';
import { formatDate } from '../lib/fuel-receipt/format-date';
import { formatTime } from '../lib/fuel-receipt/format-time';

const afternoon = new Date(2026, 11, 7, 14, 5);
const midnight = new Date(2026, 0, 3, 0, 9);
const noon = new Date(2026, 0, 3, 12, 0);

describe('formatDate', () => {
  it('prints DD/MM/YYYY and DD/MM/YY', () => {
    expect(formatDate(afternoon, 'DD/MM/YYYY')).toBe('07/12/2026');
    expect(formatDate(afternoon, 'DD/MM/YY')).toBe('07/12/26');
    expect(formatDate(midnight, 'DD/MM/YY')).toBe('03/01/26');
  });
});

describe('formatTime', () => {
  it('prints 24h', () => {
    expect(formatTime(afternoon, '24h')).toBe('14:05');
    expect(formatTime(midnight, '24h')).toBe('00:09');
  });

  it('prints 12h with AM/PM', () => {
    expect(formatTime(afternoon, '12h')).toBe('02:05 PM');
    expect(formatTime(midnight, '12h')).toBe('12:09 AM');
    expect(formatTime(noon, '12h')).toBe('12:00 PM');
  });
});
