export type DateStyle = 'DD/MM/YYYY' | 'DD/MM/YY';

const two = (value: number) => String(value).padStart(2, '0');

export function formatDate(date: Date, style: DateStyle): string {
  const year = style === 'DD/MM/YYYY' ? String(date.getFullYear()) : two(date.getFullYear() % 100);
  return `${two(date.getDate())}/${two(date.getMonth() + 1)}/${year}`;
}
