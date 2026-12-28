import chromium from '@sparticuz/chromium';
// Use the npm-pinned binary with CPU rendering, without the serverless package's unrelated security overrides.
export const browserOptions = {
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? (await chromium.executablePath()),
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--disable-lcd-text',
    '--font-render-hinting=none',
  ],
  headless: true,
};
