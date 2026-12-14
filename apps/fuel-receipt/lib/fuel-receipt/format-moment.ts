import { formatDate } from './format-date';
import { formatTime } from './format-time';
import type { TemplateConfig } from './receipt-templates';

export function formatMoment(
  moment: Date | null,
  config: Pick<TemplateConfig, 'dateStyle' | 'clock'>,
): { date: string; time: string } {
  if (!moment) return { date: '--/--/----', time: '--:--' };
  return { date: formatDate(moment, config.dateStyle), time: formatTime(moment, config.clock) };
}
