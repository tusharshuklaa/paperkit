import type { TemplateConfig } from './receipt-templates';

const placeholders = { entered: 'Not Entered', available: 'Not Available' } as const;

// null means drop the line; '' means keep an empty line.
export function resolveBlank(
  value: string,
  blank: TemplateConfig['blank'],
  placeholder: keyof typeof placeholders,
): string | null {
  if (value !== '') return value;
  if (blank === 'placeholder') return placeholders[placeholder];
  return blank === 'empty' ? '' : null;
}
