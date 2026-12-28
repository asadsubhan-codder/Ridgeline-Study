import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 90_000,
  // The built app, so reloading a page hundreds of times stays quick.
  use: { baseURL: 'http://localhost:5267', channel: 'chrome', serviceWorkers: 'block' },
  webServer: { command: 'npm run build && npm run preview -- --port 5267 --strictPort', url: 'http://localhost:5267', reuseExistingServer: false },
});
