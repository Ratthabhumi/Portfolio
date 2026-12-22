import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    reducedMotion: 'reduce',
    // Set PLAYWRIGHT_CHROMIUM_PATH to use an installed Chromium instead of Playwright's own.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: 'npm run preview -- --port 4321 --ignore-lock',
    url: 'http://localhost:4321/Portfolio/',
    reuseExistingServer: !process.env.CI,
  },
});
