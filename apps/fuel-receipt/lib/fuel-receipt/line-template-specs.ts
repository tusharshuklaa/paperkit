type LabelSet = {
  tel: string;
  fccId: string;
  cst: string;
  lst: string;
  vat: string;
  fip: string;
  nozzle: string;
  product: string;
  density: string;
  preset: string;
  rate: string;
  volume: string;
  amount: string;
  atot: string;
  vtot: string;
  vehicle: string;
  mobile: string;
  attendant: string;
  fccDate: string;
  fccTime: string;
  payment: string;
  date: string;
  time: string;
  printed: string;
};

export type LineSpec = {
  mode: 'colon' | 'split';
  logo: boolean;
  densityUnit: string;
  labels: LabelSet;
};

const condensed: LabelSet = {
  tel: 'Tel. No.',
  fccId: 'FCC ID',
  cst: 'CST No.',
  lst: 'LST No.',
  vat: 'VAT No.',
  fip: 'FIP No.',
  nozzle: 'Nozzle No.',
  product: 'Product',
  density: 'Density',
  preset: 'Preset Type',
  rate: 'Rate(Rs/Ltr)',
  volume: 'Volume(Ltr.)',
  amount: 'Amount(Rs)',
  atot: 'Atot',
  vtot: 'Vtot',
  vehicle: 'Vehicle No.',
  mobile: 'Mobile No.',
  attendant: 'Attendant ID',
  fccDate: 'FCC Date',
  fccTime: 'FCC Time',
  payment: 'Payment',
  date: 'Date',
  time: 'Time',
  printed: 'Printed on',
};

export const lineTemplateSpecs = {
  '1': { mode: 'colon', logo: true, densityUnit: 'kg/m³', labels: condensed },
  '2': {
    mode: 'colon',
    logo: true,
    densityUnit: 'KG/M3',
    labels: { ...condensed, rate: 'RATE/LTR', volume: 'VOLUME(LTR)', amount: 'AMOUNT(RS)' },
  },
  '3': {
    mode: 'split',
    logo: true,
    densityUnit: 'kg/m³',
    labels: { ...condensed, rate: 'Rate (Rs/L)', volume: 'Volume (L)', amount: 'Amount (Rs)' },
  },
  '4': {
    mode: 'colon',
    logo: false,
    densityUnit: 'KG/M3',
    labels: { ...condensed, rate: 'RATE', volume: 'VOLUME', amount: 'AMOUNT' },
  },
} as const satisfies Record<'1' | '2' | '3' | '4', LineSpec>;
