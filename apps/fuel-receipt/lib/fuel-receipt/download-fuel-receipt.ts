import { ReceiptPdfPage } from '@fuel/components/ReceiptPdfPage';
import { Document } from '@react-pdf/renderer';
import { downloadPdf } from '@repo/document-engine';
import { createElement } from 'react';
import type { FormValues } from './form-schema';
import { layoutReceipt } from './layout-receipt';
import { receiptDataFromForm } from './receipt-data';
import { receiptFileName } from './receipt-file-name';
import { registerPdfFonts } from './register-pdf-fonts';
import { renderEffectLayer } from './render-effect-layer';

export async function downloadFuelReceipt(values: FormValues): Promise<void> {
  registerPdfFonts();
  const data = receiptDataFromForm(values);
  const layout = layoutReceipt(data);
  const effectsSrc = await renderEffectLayer(layout, data);
  const page = createElement(ReceiptPdfPage, { data, layout, effectsSrc });
  await downloadPdf(
    createElement(Document, { title: 'Fuel Receipt' }, page),
    receiptFileName(values),
  );
}
