import { describe, expect, it } from 'bun:test';
import { checkLogoFile } from '../lib/fuel-receipt/check-logo-file';

describe('checkLogoFile', () => {
  it('accepts PNG, JPEG and WebP up to 1 MB', () => {
    for (const type of ['image/png', 'image/jpeg', 'image/webp']) {
      expect(checkLogoFile({ type, size: 1_000_000 })).toBeNull();
    }
  });

  it('rejects other types and oversize files with a message', () => {
    expect(checkLogoFile({ type: 'application/pdf', size: 100 })).toMatch(/PNG, JPEG or WebP/);
    expect(checkLogoFile({ type: 'image/svg+xml', size: 100 })).toMatch(/PNG, JPEG or WebP/);
    expect(checkLogoFile({ type: 'image/png', size: 1_000_001 })).toMatch(/1 MB/);
    expect(checkLogoFile({ type: 'image/png', size: 0 })).toMatch(/empty/);
  });
});
