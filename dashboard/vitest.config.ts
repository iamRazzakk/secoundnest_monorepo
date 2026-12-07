import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Unit tests only: pure domain and utility code, no browser needed. E2E lives in e2e/ (Playwright).
export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
