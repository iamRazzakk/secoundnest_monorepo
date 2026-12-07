import { defineConfig, devices } from '@playwright/test'

const PORT = 5180
const baseURL = `http://localhost:${PORT}`

/**
 * End-to-end tests against the real app with the in-browser mock API. Starts its own Vite
 * server on 5180 (--bypass-lock: Vite 8 otherwise refuses while a dev server on 5173 is running).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Every test gets a fresh context, so mock data (localStorage) starts from the seed.
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { VITE_USE_MOCKS: 'true' },
  },
})
