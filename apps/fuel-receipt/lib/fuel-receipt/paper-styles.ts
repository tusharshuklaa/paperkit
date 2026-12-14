import type { FormValues } from './form-schema';

export type PaperStyleId = FormValues['paperStyle'];

export const paperStyles: Record<PaperStyleId, { label: string; paper: string; ink: string }> = {
  fresh: { label: 'Fresh thermal', paper: '#fcfcfa', ink: '#1c1c1c' },
  faded: { label: 'Faded thermal', paper: '#f3f1ea', ink: '#6b6a66' },
  dotmatrix: { label: 'Dot-matrix stock', paper: '#eef3ea', ink: '#2c3b6b' },
  plain: { label: 'Plain', paper: '#ffffff', ink: '#111111' },
};
