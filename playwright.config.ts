import { defineConfig, devices } from '@playwright/test'

/**
 * Browser tests for the components, run against the docs site: each test opens a component's page and
 * drives its examples. `npm test` reuses a dev server already running on :3000, or starts one.
 * Locally they run in Edge, which Windows ships with; in CI, in Playwright's Chromium (`npx playwright install chromium`).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
    viewport: { width: 1300, height: 800 },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'msedge' } }],
  webServer: { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120_000 },
})
