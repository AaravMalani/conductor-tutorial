import { defineConfig } from '@playwright/test';
import { browserOptions } from './scripts/browser-runtime.mjs';
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  updateSnapshots: 'none',
  workers: 2,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    locale: 'en-US',
    timezoneId: 'UTC',
    deviceScaleFactor: 1,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: browserOptions,
  },
  expect: { toHaveScreenshot: { threshold: 0.1, maxDiffPixelRatio: 0.001 } },
  snapshotPathTemplate: '{testDir}/visual-baselines/{arg}{ext}',
  webServer: {
    command: 'npm run dev -- --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
