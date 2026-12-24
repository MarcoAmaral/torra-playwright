import { defineConfig, devices } from '@playwright/test';
import { BASE_URL } from './src/env.js';

export default defineConfig({
  globalSetup: './src/global-setup.ts',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' },
  },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'phone',
      testIgnore: /tests\/(api|unit|ui\/desktop-only)\//,
      use: { ...devices['Pixel 7'] },
    },
  ],
});
