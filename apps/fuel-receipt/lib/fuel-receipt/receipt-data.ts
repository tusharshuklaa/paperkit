import { calculateDispense } from './calculate-dispense';
import { type FormValues, formSchema } from './form-schema';
import { fuelCompanies } from './fuel-companies';
import { parseDateTime } from './parse-date-time';
import { parseNumber } from './parse-number';
import { receiptTemplates } from './receipt-templates';

export type ReceiptData = {
  companyId: FormValues['companyId'];
  template: FormValues['template'];
  paperSize: FormValues['paperSize'];
  paperStyle: FormValues['paperStyle'];
  logo: string;
  greeting: string;
  duplicateCopy: boolean;
  showSeparators: boolean;
  extraTopMm: number;
  extraBottomMm: number;
  stationName: string;
  address: string;
  telNo: string;
  fccId: string;
  cstNo: string;
  lstNo: string;
  vatNo: string;
  receiptNoLabel: string;
  receiptNo: string;
  fipNo: string;
  nozzleNo: string;
  productName: string;
  density: string;
  presetType: 'Amount' | 'Volume';
  rate: number | null;
  volume: number | null;
  volumeWidth: number;
  amount: number | null;
  totalizers: { atot: string; vtot: string } | null;
  vehicleNo: string;
  mobileNo: string;
  transactionAt: Date | null;
  printedAt: Date | null;
  attendantId: string;
  fccDate: string;
  fccTime: string;
  payment: 'Cash' | 'Card' | 'UPI';
  footer: string;
  effects: FormValues['effects'];
  effectSeed: number;
};

const payments = { cash: 'Cash', card: 'Card', upi: 'UPI' } as const;
const previewPaperMm = formSchema.innerType().shape.extraTopMm.catch(0);

function formatMobile(value: string): string {
  const digits = value.replace(/[\s-]/g, '');
  return /^\d{10}$/.test(digits) ? `${digits.slice(0, 5)} ${digits.slice(5)}` : value.trim();
}

function printedAt(values: FormValues, transactionAt: Date | null): Date | null {
  if (values.printedOn !== '') {
    return parseDateTime(values.printedOn.slice(0, 10), values.printedOn.slice(11));
  }
  return transactionAt ? new Date(transactionAt.getTime() + 60_000) : null;
}

export function receiptDataFromForm(values: FormValues): ReceiptData {
  const dispense = calculateDispense({
    presetType: values.presetType,
    rate: parseNumber(values.rate),
    amount: parseNumber(values.amount),
    volume: parseNumber(values.volume),
  });
  const transactionAt = parseDateTime(values.date, values.time);
  const template = receiptTemplates[values.template];
  const iocl = values.companyId === 'iocl';
  const volumeDigits =
    values.presetType === 'volume' && dispense.volume !== null
      ? values.volume.replace(/[,\s]/g, '').match(/^0\d+/)?.[0].length
      : undefined;

  return {
    companyId: values.companyId,
    template: values.template,
    paperSize: values.paperSize,
    paperStyle: values.paperStyle,
    greeting: values.greeting?.trim() ?? (iocl ? 'Welcomes You' : template.welcome),
    duplicateCopy: values.duplicateCopy,
    showSeparators: values.showSeparators ?? !iocl,
    extraTopMm: previewPaperMm.parse(values.extraTopMm),
    extraBottomMm: previewPaperMm.parse(values.extraBottomMm),
    logo: values.companyId === 'other' ? values.customLogo : fuelCompanies[values.companyId].logo,
    stationName: values.stationName.trim(),
    address: values.address.trim(),
    telNo: values.telNo.trim(),
    fccId: values.fccId.trim(),
    cstNo: values.cstNo.trim(),
    lstNo: values.lstNo.trim(),
    vatNo: values.vatNo.trim(),
    receiptNoLabel: values.receiptNoLabel,
    receiptNo: values.receiptNo.trim(),
    fipNo: values.fipNo.trim(),
    nozzleNo: values.nozzleNo.trim(),
    productName: values.productName.trim() || (values.product === 'petrol' ? 'Petrol' : 'Diesel'),
    density: values.density.trim(),
    presetType: values.presetType === 'amount' ? 'Amount' : 'Volume',
    rate: parseNumber(values.rate),
    volume: dispense.volume,
    volumeWidth: volumeDigits ? volumeDigits + 3 : 0,
    amount: dispense.amount,
    totalizers: values.showTotalizers
      ? { atot: values.atot.trim(), vtot: values.vtot.trim() }
      : null,
    vehicleNo: values.vehicleNo.trim().toUpperCase(),
    mobileNo: formatMobile(values.mobileNo),
    transactionAt,
    printedAt: printedAt(values, transactionAt),
    attendantId: values.attendantId.trim(),
    fccDate: values.fccDate.trim(),
    fccTime: values.fccTime.trim(),
    payment: payments[values.paymentMode],
    footer: values.footer.trim() || ((values.showTemplateFooter ?? !iocl) ? template.footer : ''),
    effects: values.effects,
    effectSeed: values.effectSeed,
  };
}
