import { z } from 'zod';
import { calculateDispense } from './calculate-dispense';
import { LOGO_DATA_URL_LIMIT } from './logo-data-url-limit';
import { parseDateTime } from './parse-date-time';
import { parseNumber } from './parse-number';

const extraPaperMm = z.number().int().min(0).max(100).default(0);

const effect = z.object({
  on: z.boolean(),
  intensity: z.enum(['light', 'medium', 'heavy']),
  seed: z.number().int().optional(),
});

export const formSchema = z
  .object({
    companyId: z.enum(['iocl', 'bpcl', 'hpcl', 'nayara', 'jio-bp', 'shell', 'other']),
    greeting: z.string().max(80).nullable().default(null),
    duplicateCopy: z.boolean().default(false),
    showSeparators: z.boolean().nullable().default(null),
    showTemplateFooter: z.boolean().nullable().default(null),
    extraTopMm: extraPaperMm,
    extraBottomMm: extraPaperMm,
    customLogo: z
      .string()
      .max(LOGO_DATA_URL_LIMIT)
      .refine((value) => value === '' || /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value)),
    stationName: z.string().trim().min(1, 'Enter the station name').max(40),
    address: z.string().trim().min(1, 'Enter the station address').max(120),
    telNo: z.string().max(24),
    fccId: z.string().max(24),
    cstNo: z.string().max(24),
    lstNo: z.string().max(24),
    vatNo: z.string().max(24),
    template: z.enum(['1', '2', '3', '4', '5']),
    paperStyle: z.enum(['fresh', 'faded', 'dotmatrix', 'plain']),
    paperSize: z.enum(['80mm', '58mm', '76mm', 'a6']),
    footer: z.string().max(80),
    receiptNoLabel: z.enum(['Receipt No.', 'Inv. No.']),
    receiptNo: z.string().trim().min(1, 'Enter the receipt number').max(14),
    fipNo: z.string().max(6),
    nozzleNo: z.string().max(6),
    product: z.enum(['petrol', 'diesel']),
    productName: z.string().max(20),
    density: z
      .string()
      .max(10)
      .refine((value) => {
        if (value.trim() === '') return true;
        const density = parseNumber(value);
        return density !== null && density >= 710 && density <= 860;
      }, 'Density should be between 710 and 860 kg/m³'),
    presetType: z.enum(['amount', 'volume']),
    rate: z.string().max(12),
    amount: z.string().max(12),
    volume: z.string().max(12),
    showTotalizers: z.boolean(),
    atot: z.string().max(16),
    vtot: z.string().max(16),
    vehicleNo: z.string().max(16),
    mobileNo: z
      .string()
      .max(16)
      .refine(
        (value) => value.trim() === '' || /^\d{10}$/.test(value.replace(/[\s-]/g, '')),
        'Mobile number must be 10 digits',
      ),
    date: z.string(),
    time: z.string(),
    printedOn: z.string().max(16),
    attendantId: z.string().max(16),
    fccDate: z.string().max(16),
    fccTime: z.string().max(16),
    paymentMode: z.enum(['cash', 'card', 'upi']),
    effects: z.object({
      fold: effect,
      crumple: effect,
      fade: effect,
      streak: effect,
      smudge: effect,
    }),
    effectSeed: z.number().int(),
  })
  .superRefine((values, context) => {
    if (!parseDateTime(values.date, '00:00')) {
      context.addIssue({ code: 'custom', path: ['date'], message: 'Enter a valid date' });
    }
    if (!parseDateTime('2000-01-01', values.time)) {
      context.addIssue({ code: 'custom', path: ['time'], message: 'Enter a valid time' });
    }
    if (
      values.printedOn !== '' &&
      !parseDateTime(values.printedOn.slice(0, 10), values.printedOn.slice(11))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['printedOn'],
        message: 'Enter a valid print time',
      });
    }

    const rate = parseNumber(values.rate);
    if (rate === null || rate <= 0) {
      context.addIssue({ code: 'custom', path: ['rate'], message: 'Enter a rate above 0' });
    }
    const primary = values.presetType === 'amount' ? 'amount' : 'volume';
    const typed = parseNumber(values[primary]);
    if (typed === null || typed <= 0) {
      context.addIssue({ code: 'custom', path: [primary], message: `Enter a ${primary} above 0` });
      return;
    }
    const result = calculateDispense({
      presetType: values.presetType,
      rate,
      amount: parseNumber(values.amount),
      volume: parseNumber(values.volume),
    });
    if (result.volume !== null && result.volume > 9999.99) {
      context.addIssue({
        code: 'custom',
        path: [primary],
        message: 'Volume cannot be more than 9999.99 litres',
      });
    }
  });

export type FormValues = z.infer<typeof formSchema>;
