import type { Page } from '@playwright/test';

// Made-up values only; none are copied from a real receipt.
export async function fillReceipt(page: Page) {
  await page.getByLabel('Station name', { exact: true }).fill('SHREE GANESH FUELS');
  await page
    .getByLabel('Address', { exact: true })
    .fill('PLOT 12, RING ROAD, LAJPAT NAGAR, NEW DELHI 110024');
  await page.getByLabel('Tel. No.', { exact: true }).fill('011-2345 6789');
  await page.getByLabel('FCC ID', { exact: true }).fill('0000000001234567');
  await page.getByLabel('VAT No.', { exact: true }).fill('07123456789');
  await page.getByRole('tab', { name: 'Transaction' }).click();
  await page.getByLabel('Number', { exact: true }).fill('K4521');
  await page.getByLabel('FIP No.', { exact: true }).fill('02');
  await page.getByLabel('Nozzle No.', { exact: true }).fill('04');
  await page.getByLabel('Density (kg/m³)', { exact: true }).fill('745.3');
  await page.getByLabel('Rate (Rs per litre)', { exact: true }).fill('98.25');
  await page.getByLabel('Amount (Rs)', { exact: true }).fill('500');
  await page.getByLabel('Vehicle No.', { exact: true }).fill('dl 3c ab 1234');
  await page.getByLabel('Mobile No.', { exact: true }).fill('98765 43210');
  await page.getByLabel('Date', { exact: true }).fill('2026-12-07');
  await page.getByLabel('Time', { exact: true }).fill('14:05');
}
