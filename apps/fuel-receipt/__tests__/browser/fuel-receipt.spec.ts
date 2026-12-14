import { type Page, expect, test } from '@playwright/test';
import { fillReceipt } from './fixtures/fill-receipt';
import { readPdf } from './fixtures/read-pdf';

const MM_TO_PX = 96 / 25.4;
const MM_TO_PT = 72 / 25.4;

const templates = [
  { id: '1', label: /Condensed/, widthMm: 80 },
  { id: '2', label: /Uppercase mono/, widthMm: 80 },
  { id: '3', label: /Two-column/, widthMm: 80 },
  { id: '4', label: /Dot-matrix/, widthMm: 76 },
  { id: '5', label: /Cash memo/, widthMm: 105 },
] as const;

async function openReceipt(page: Page) {
  await page.goto('/');
  // The form resets to the browser clock once on mount; wait for that before typing.
  await expect(page.getByLabel('Date', { exact: true })).not.toHaveValue('2000-01-01');
}

async function downloadPdf(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20_000 }),
    page.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  return download;
}

const compact = (text: string) => text.replace(/\s+/g, '');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => undefined;
  });
});

test('fresh form shows placeholders, no NaN, and reserves space for errors', async ({ page }) => {
  await openReceipt(page);
  const sheet = page.locator('.receipt-sheet');
  await expect(sheet).not.toContainText(/NaN|undefined|Invalid/);
  await expect(sheet).toContainText('Not Entered');
  await expect(sheet).toContainText('Not Available');

  await page.getByRole('tab', { name: 'Transaction' }).click();
  const rate = page.getByLabel('Rate (Rs per litre)', { exact: true });
  const amount = page.getByLabel('Amount (Rs)', { exact: true });
  const pageTop = () =>
    amount.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
  const top = await pageTop();
  await rate.focus();
  await rate.fill('0');
  await amount.focus();
  await expect(rate).toHaveAttribute('aria-invalid', 'true');
  await expect(rate).toHaveAccessibleDescription('Enter a rate above 0');
  expect(await pageTop()).toBe(top);
  await rate.fill('98.25');
  await expect(rate).not.toHaveAttribute('aria-invalid', 'true');
});

test('typing a partial number never shows NaN and calculates volume from amount', async ({
  page,
}) => {
  await openReceipt(page);
  const sheet = page.locator('.receipt-sheet');
  await page.getByRole('tab', { name: 'Transaction' }).click();
  await page.getByLabel('Rate (Rs per litre)', { exact: true }).fill('98.');
  await page.getByLabel('Amount (Rs)', { exact: true }).fill('5');
  await expect(sheet).not.toContainText(/NaN|Infinity/);
  await page.getByLabel('Rate (Rs per litre)', { exact: true }).fill('98.25');
  await page.getByLabel('Amount (Rs)', { exact: true }).fill('500');
  await expect(page.locator('.calculated__value')).toHaveText('5.09 L');
  await page.getByRole('radio', { name: 'Volume' }).check();
  await page.getByLabel('Volume (litres)', { exact: true }).fill('3.33');
  await expect(page.locator('.calculated__value')).toHaveText('327.17 Rs');
});

for (const template of templates) {
  test(`template ${template.id}: preview size, PDF size, selectable text and preview parity`, async ({
    page,
  }) => {
    await openReceipt(page);
    await fillReceipt(page);
    await page.getByRole('tab', { name: 'Appearance' }).click();
    await expect(page.getByText('Template and paper').locator('..')).toHaveJSProperty('open', true);
    await page.getByRole('radio', { name: template.label }).check();
    const sheet = page.locator('.receipt-sheet');
    await expect(sheet).toContainText('SHREE GANESH FUELS');
    await expect(sheet).not.toContainText(/NaN|undefined|Invalid/);
    await page.evaluate(() => document.fonts.ready);

    const box = await sheet.boundingBox();
    expect(box?.width).toBeCloseTo(template.widthMm * MM_TO_PX, 0);

    const download = await downloadPdf(page);
    expect(download.suggestedFilename()).toBe(
      'fuel-receipt-shree-ganesh-fuels-2026-12-07-k4521.pdf',
    );
    const pages = await readPdf(download);
    expect(pages).toHaveLength(1);
    const [pdf] = pages;
    expect(pdf?.widthPt).toBeCloseTo(template.widthMm * MM_TO_PT, 0);
    expect((pdf?.heightPt ?? 0) / MM_TO_PT).toBeCloseTo((box?.height ?? 0) / MM_TO_PX, 0);
    expect(pdf?.text).toContain('SHREE GANESH FUELS');
    expect(pdf?.text).toContain('500.00');
    expect(pdf?.text).toContain('K4521');
    expect(compact(pdf?.text ?? '')).toBe(compact((await sheet.textContent()) ?? ''));
  });
}

test('58 mm paper narrows the thermal templates', async ({ page }) => {
  await openReceipt(page);
  await fillReceipt(page);
  await page.getByRole('tab', { name: 'Appearance' }).click();
  await expect(page.getByRole('heading', { name: 'Fuel Receipt', exact: true })).toHaveCount(0);
  await page.getByLabel('Paper Size').selectOption('58mm');
  const box = await page.locator('.receipt-sheet').boundingBox();
  expect(box?.width).toBeCloseTo(58 * MM_TO_PX, 0);
  const pdf = (await readPdf(await downloadPdf(page)))[0];
  expect(pdf?.widthPt).toBeCloseTo(58 * MM_TO_PT, 0);
});

test('switching templates keeps what was typed', async ({ page }) => {
  await openReceipt(page);
  await fillReceipt(page);
  await page.getByRole('tab', { name: 'Appearance' }).click();
  await page.getByRole('radio', { name: /Dot-matrix/ }).check();
  await expect(page.getByLabel('Station name', { exact: true })).toHaveValue('SHREE GANESH FUELS');
  await expect(page.getByLabel('Paper Size')).toHaveValue('76mm');
  await page.getByRole('radio', { name: /Condensed/ }).check();
  await expect(page.getByLabel('Rate (Rs per litre)', { exact: true })).toHaveValue('98.25');
});

test('aging effects: decorative in preview and PDF, shuffle changes them, print leaves them out', async ({
  page,
}) => {
  await openReceipt(page);
  await fillReceipt(page);
  const plain = (await readPdf(await downloadPdf(page)))[0];

  await page.getByRole('tab', { name: 'Appearance' }).click();
  await page.locator('.effects-controls summary').click();
  const effects = page.locator('.receipt-effects');
  for (const name of ['Fold lines', 'Wrinkled']) {
    const control = page.getByRole('checkbox', { name, exact: true });
    await control.check();
    const inkPixels = await effects.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Missing canvas context');
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, canvas.height / 2, canvas.width, canvas.height / 2);
      let dark = 0;
      for (let index = 0; index < data.length; index += 4) {
        if ((data[index] ?? 255) < 100 && data[index + 3] === 255) dark++;
      }
      return dark;
    });
    expect(inkPixels, name).toBeGreaterThan(1000);
    await control.uncheck();
  }
  for (const name of ['fold', 'crumple', 'fade', 'streak', 'smudge']) {
    await page.locator(`input[name="effects.${name}.on"]`).check();
  }
  await expect(effects).toHaveCount(1);
  await expect(effects).toHaveAttribute('aria-hidden', 'true');
  await expect(effects).toHaveAttribute('alt', '');
  const before = await effects.getAttribute('src');
  const row = page.locator('.receipt-row').last();
  await expect(row).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await page.getByRole('button', { name: 'Shuffle' }).click();
  await expect(effects).toBeVisible();
  await expect.poll(() => effects.getAttribute('src')).not.toBe(before);

  const aged = (await readPdf(await downloadPdf(page)))[0];
  expect(aged?.images).toBe((plain?.images ?? 0) + 1);
  expect(aged?.text).toBe(plain?.text);

  await page.emulateMedia({ media: 'print' });
  await expect(effects).toBeHidden();
  await expect(row).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('.receipt-sheet')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeHidden();
  const printed = await readPdf(await page.pdf({ preferCSSPageSize: true }));
  expect(printed).toHaveLength(1);
  expect(printed[0]?.widthPt).toBeCloseTo(80 * MM_TO_PT, 0);
  expect(printed[0]?.images).toBe(plain?.images);
});

test('Other company takes an uploaded logo and rejects bad files', async ({ page }) => {
  await openReceipt(page);
  await page.getByLabel('Fuel Company').selectOption('other');
  await expect(page.locator('.receipt-row img')).toHaveCount(0);
  const input = page.getByLabel('Upload company logo');
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  );
  await input.setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'Uploaded logo' })).toBeVisible();
  await expect(page.locator('.receipt-row img')).toHaveCount(1);
  await input.setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('hi'),
  });
  await expect(page.getByText('Use a PNG, JPEG or WebP image.')).toBeVisible();
  await input.setInputFiles({
    name: 'big.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(1_000_001),
  });
  await expect(page.getByText('Use an image under 1 MB.')).toBeVisible();
});

test('profiles: save, restore on next visit, duplicate, delete with confirmation, per-product rate', async ({
  page,
}) => {
  page.on('dialog', (dialog) =>
    dialog.type() === 'prompt' ? dialog.accept('Main outlet') : dialog.accept(),
  );
  await openReceipt(page);
  await fillReceipt(page);
  await page.getByRole('tab', { name: 'Station' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText('Saved profile Main outlet.');

  await page.getByRole('tab', { name: 'Transaction' }).click();
  await page.getByRole('radio', { name: 'Diesel' }).check();
  await page.getByLabel('Rate (Rs per litre)', { exact: true }).fill('90.1');
  await page.getByRole('tab', { name: 'Station' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText('Updated Main outlet.');

  await page.reload();
  await expect(page.getByLabel('Station name', { exact: true })).toHaveValue('SHREE GANESH FUELS');
  await expect(page.getByLabel('Number', { exact: true })).toHaveValue('K4522');
  await expect(page.getByLabel('Rate (Rs per litre)', { exact: true })).toHaveValue('98.25');
  await page.getByRole('tab', { name: 'Transaction' }).click();
  await page.getByRole('radio', { name: 'Diesel' }).check();
  await expect(page.getByLabel('Rate (Rs per litre)', { exact: true })).toHaveValue('90.1');

  await page.getByRole('tab', { name: 'Station' }).click();
  await page.getByRole('button', { name: 'Duplicate' }).click();
  await expect(page.getByLabel('Saved profiles')).toContainText('Main outlet copy');
  page.removeAllListeners('dialog');
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByLabel('Saved profiles')).toContainText('Main outlet copy');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByLabel('Saved profiles')).not.toContainText('Main outlet copy');
});

test('a full browser storage is reported and earlier saved data stays', async ({ page }) => {
  page.on('dialog', (dialog) =>
    dialog.type() === 'prompt' ? dialog.accept('Main outlet') : dialog.accept(),
  );
  await openReceipt(page);
  await fillReceipt(page);
  await page.getByRole('tab', { name: 'Station' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText('Saved profile Main outlet.');
  const saved = await page.evaluate(() => localStorage.getItem('paperkit.fuel-receipt.profiles'));

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.getByRole('button', { name: 'Duplicate' }).click();
  await expect(page.locator('.receipt-output-message')).toContainText('Browser storage is full');
  expect(await page.evaluate(() => localStorage.getItem('paperkit.fuel-receipt.profiles'))).toBe(
    saved,
  );
});

test('drafts are saved only when kept and everything clears on request', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await openReceipt(page);
  await fillReceipt(page);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await expect(page.getByRole('button', { name: 'Restore draft' })).toBeDisabled();

  await page.getByRole('button', { name: 'Keep draft' }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText('Draft kept in this browser.');
  await page.reload();
  await expect(page.getByLabel('Station name', { exact: true })).toHaveValue('');
  await page.getByRole('button', { name: 'Restore draft' }).click();
  await expect(page.getByLabel('Station name', { exact: true })).toHaveValue('SHREE GANESH FUELS');
  await expect(page.getByLabel('Number', { exact: true })).toHaveValue('K4521');

  await page.getByRole('button', { name: 'Clear saved data' }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText('Saved data cleared.');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await expect(page.getByRole('button', { name: 'Restore draft' })).toBeDisabled();
});

test('an invalid receipt is not output and focuses the first problem', async ({ page }) => {
  await openReceipt(page);
  await page.getByRole('button', { name: 'Download PDF' }).click();
  await expect(page.locator('.receipt-output-message')).toHaveText(
    'Complete the highlighted details first.',
  );
  await expect(page.getByLabel('Station name', { exact: true })).toBeFocused();
});

test('no request carries form data and nothing leaves the origin', async ({ page, baseURL }) => {
  const requests: { url: string; method: string; body: string | null }[] = [];
  page.on('request', (request) =>
    requests.push({ url: request.url(), method: request.method(), body: request.postData() }),
  );
  await openReceipt(page);
  await fillReceipt(page);
  await downloadPdf(page);
  const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
  expect(
    requests.filter(
      (request) =>
        !request.url.startsWith(origin) &&
        !request.url.startsWith('blob:') &&
        !request.url.startsWith('data:'),
    ),
  ).toEqual([]);
  expect(requests.filter((request) => request.method !== 'GET' || request.body)).toEqual([]);
});

test('the page never scrolls sideways', async ({ page }) => {
  await openReceipt(page);
  await fillReceipt(page);
  await page.getByRole('tab', { name: 'Appearance' }).click();
  for (const template of templates) {
    await page.getByRole('radio', { name: template.label }).check();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('zoom changes the preview scale and the receipt keeps its page size for print', async ({
  page,
}) => {
  await openReceipt(page);
  const sheet = page.locator('.receipt-sheet');
  const before = (await sheet.boundingBox())?.width ?? 0;
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.locator('.zoom-level')).toHaveText('125%');
  expect((await sheet.boundingBox())?.width ?? 0).toBeGreaterThan(before);
  await expect
    .poll(() => page.evaluate(() => document.querySelector('.receipt-preview style')?.textContent))
    .toContain('@page { size: 80mm');
});
