import { createDefaultValues } from '../../lib/fuel-receipt/create-default-values';
import type { FormValues } from '../../lib/fuel-receipt/form-schema';

export const filledValues: FormValues = {
  ...createDefaultValues(new Date(2026, 11, 7, 14, 5)),
  companyId: 'iocl',
  stationName: 'SHREE GANESH FUELS',
  address: 'PLOT 12, RING ROAD, LAJPAT NAGAR, NEW DELHI 110024',
  telNo: '011-2345 6789',
  fccId: '0000000001234567',
  cstNo: '',
  lstNo: '07ABCDE1234F1Z5',
  vatNo: '07123456789',
  receiptNo: 'K4521',
  fipNo: '02',
  nozzleNo: '04',
  density: '745.3',
  rate: '98.25',
  amount: '500',
  vehicleNo: 'dl 3c ab 1234',
  mobileNo: '98765 43210',
  attendantId: 'ATT-07',
};
