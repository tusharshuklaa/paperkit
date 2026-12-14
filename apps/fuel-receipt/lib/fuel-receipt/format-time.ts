export type ClockStyle = '12h' | '24h';

const two = (value: number) => String(value).padStart(2, '0');

export function formatTime(date: Date, style: ClockStyle): string {
  const minutes = two(date.getMinutes());
  if (style === '24h') return `${two(date.getHours())}:${minutes}`;
  const hour = date.getHours() % 12 || 12;
  return `${two(hour)}:${minutes} ${date.getHours() < 12 ? 'AM' : 'PM'}`;
}
