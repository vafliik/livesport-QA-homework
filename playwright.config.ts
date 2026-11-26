import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Retry jen odhalí flaky test (v reportu je pak "flaky"), neopraví ho.
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: process.env.CI
    ? [['list'], ['junit', { outputFile: 'results/junit.xml' }], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.livesport.cz',
    // timezoneId pro zajištění správného časového pásma (UTC).
    locale: 'cs-CZ',
    timezoneId: 'Europe/Prague',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Rozšíření:
    // - mobil: { name: 'mobile', use: devices['Pixel 7'], grep: /@p1/ }
    // - jazykové mutace: vlastní projekt s baseURL, locale a timezoneId (např. flashscore.co.uk, Europe/London)
    //   a texty mutace v data/; spouštět jen testy @smoke
    // - setup projekt, který jednou odmítne cookies a uloží storageState pro ostatní testy
  ],
});
