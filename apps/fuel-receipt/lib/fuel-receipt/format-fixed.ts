export function formatFixed(value: number | null, width = 0): string {
  return (value ?? 0).toFixed(2).padStart(width, '0');
}
