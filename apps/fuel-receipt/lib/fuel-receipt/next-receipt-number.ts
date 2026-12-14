export function nextReceiptNumber(current: string): string {
  const match = /^(.*?)(\d+)$/.exec(current.trim());
  if (!match) return '';
  const [, prefix = '', digits = ''] = match;
  const next = String(BigInt(digits) + 1n);
  return `${prefix}${next.padStart(digits.length, '0')}`;
}
