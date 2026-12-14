import type { FormValues } from './form-schema';
import type { DateStyle } from './format-date';
import type { ClockStyle } from './format-time';
import type { PaperSizeId } from './paper-sizes';
import type { PaperStyleId } from './paper-styles';

export type TemplateId = FormValues['template'];
export type FontKey = 'condensed' | 'mono' | 'dot' | 'hand' | 'thermal';

export type TemplateConfig = {
  name: string;
  detail: string;
  font: FontKey;
  weight: 400 | 700;
  fontPt: number;
  lineMm: number;
  charWidthEm: number;
  papers: PaperSizeId[];
  defaultPaper: PaperSizeId;
  defaultStyle: PaperStyleId;
  dateStyle: DateStyle;
  clock: ClockStyle;
  padWidth: number;
  // Blank Vehicle/Mobile/Ops fields: print a placeholder, drop the line, or leave an empty line.
  blank: 'placeholder' | 'omit' | 'empty';
  upper: boolean;
  welcome: string;
  footer: string;
};

export const receiptTemplates: Record<TemplateId, TemplateConfig> = {
  '1': {
    name: 'Condensed',
    detail: 'Condensed sans, labels and values',
    font: 'condensed',
    weight: 400,
    fontPt: 9.5,
    lineMm: 4.2,
    charWidthEm: 0.5,
    papers: ['80mm', '58mm'],
    defaultPaper: '80mm',
    defaultStyle: 'fresh',
    dateStyle: 'DD/MM/YYYY',
    clock: '24h',
    padWidth: 0,
    blank: 'placeholder',
    upper: false,
    welcome: 'Welcome to',
    footer: 'Thank you. Visit again.',
  },
  '2': {
    name: 'Uppercase mono',
    detail: 'Uppercase monospace, zero-padded',
    font: 'mono',
    weight: 400,
    fontPt: 9,
    lineMm: 4,
    charWidthEm: 0.6,
    papers: ['80mm', '58mm'],
    defaultPaper: '80mm',
    defaultStyle: 'fresh',
    dateStyle: 'DD/MM/YY',
    clock: '24h',
    padWidth: 7,
    blank: 'placeholder',
    upper: true,
    welcome: 'WELCOME TO',
    footer: 'THANK YOU, VISIT AGAIN',
  },
  '3': {
    name: 'Two-column',
    detail: 'Labels left, values right',
    font: 'mono',
    weight: 400,
    fontPt: 9,
    lineMm: 4,
    charWidthEm: 0.6,
    papers: ['80mm', '58mm'],
    defaultPaper: '80mm',
    defaultStyle: 'faded',
    dateStyle: 'DD/MM/YYYY',
    clock: '12h',
    padWidth: 0,
    blank: 'omit',
    upper: false,
    welcome: '',
    footer: 'Thank you for fuelling with us',
  },
  '4': {
    name: 'Dot-matrix',
    detail: 'Dot-matrix printout, 76 mm',
    font: 'dot',
    weight: 700,
    fontPt: 9,
    lineMm: 4.2,
    charWidthEm: 0.6,
    papers: ['76mm'],
    defaultPaper: '76mm',
    defaultStyle: 'dotmatrix',
    dateStyle: 'DD/MM/YY',
    clock: '12h',
    padWidth: 8,
    blank: 'omit',
    upper: true,
    welcome: '',
    footer: 'THANK YOU',
  },
  '5': {
    name: 'Cash memo',
    detail: 'Pre-printed memo, handwritten values, A6',
    font: 'hand',
    weight: 400,
    fontPt: 10,
    lineMm: 4.6,
    charWidthEm: 0.4,
    papers: ['a6'],
    defaultPaper: 'a6',
    defaultStyle: 'plain',
    dateStyle: 'DD/MM/YYYY',
    clock: '12h',
    padWidth: 0,
    blank: 'empty',
    upper: false,
    welcome: '',
    footer: 'Goods once sold will not be taken back',
  },
};
