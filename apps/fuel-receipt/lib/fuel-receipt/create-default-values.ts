import type { FormValues } from './form-schema';

const two = (value: number) => String(value).padStart(2, '0');

const off = { on: false, intensity: 'medium' } as const;

export function createDefaultValues(now: Date = new Date()): FormValues {
  return {
    companyId: 'iocl',
    greeting: null,
    duplicateCopy: false,
    showSeparators: null,
    showTemplateFooter: null,
    extraTopMm: 0,
    extraBottomMm: 0,
    customLogo: '',
    stationName: '',
    address: '',
    telNo: '',
    fccId: '',
    cstNo: '',
    lstNo: '',
    vatNo: '',
    template: '1',
    paperStyle: 'fresh',
    paperSize: '80mm',
    footer: '',
    receiptNoLabel: 'Receipt No.',
    receiptNo: '',
    fipNo: '',
    nozzleNo: '',
    product: 'petrol',
    productName: '',
    density: '',
    presetType: 'amount',
    rate: '',
    amount: '',
    volume: '',
    showTotalizers: false,
    atot: '',
    vtot: '',
    vehicleNo: '',
    mobileNo: '',
    date: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`,
    time: `${two(now.getHours())}:${two(now.getMinutes())}`,
    printedOn: '',
    attendantId: '',
    fccDate: '',
    fccTime: '',
    paymentMode: 'cash',
    effects: { fold: off, crumple: off, fade: off, streak: off, smudge: off },
    effectSeed: 1,
  };
}
