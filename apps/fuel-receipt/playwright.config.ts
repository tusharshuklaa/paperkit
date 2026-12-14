import { defineConfig } from '@playwright/test';

const baseURL = process.env.FUEL_RECEIPT_BASE_URL ?? 'http://127.0.0.1:3106';

export default defineConfig({
  testDir: './__tests__/browser',
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  outputDir: '../../test-results/fuel-receipt',
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'fuel-desktop-light',
      use: { viewport: { width: 1440, height: 1000 }, colorScheme: 'light' },
    },
    {
      name: 'fuel-desktop-dark',
      use: { viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' },
    },
    {
      name: 'fuel-mobile-light',
      use: { viewport: { width: 390, height: 844 }, colorScheme: 'light' },
    },
    {
      name: 'fuel-mobile-dark',
      use: { viewport: { width: 390, height: 844 }, colorScheme: 'dark' },
    },
  ],
  webServer: {
    command: `bun run build && bun run start --port ${new URL(baseURL).port || '3106'}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
