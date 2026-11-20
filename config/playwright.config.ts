import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../e2e',
  use: {
    baseURL: 'http://localhost:4323',
  },
  webServer: {
    command: 'bun run preview --port 4323',
    url: 'http://localhost:4323',
    reuseExistingServer: true,
    timeout: 30_000,
    env: {
      ASTRO_TELEMETRY_DISABLED: '1',
    },
  },
});
