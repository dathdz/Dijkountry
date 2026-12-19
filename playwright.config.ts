import { defineConfig } from '@playwright/test'

const preview = process.env.E2E_PREVIEW === '1'
const port = preview ? 4173 : 5173
const baseURL = 'http://127.0.0.1:' + port

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    viewport: { width: 1440, height: 960 },
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
  },
  webServer: {
    command:
      'npm run ' +
      (preview ? 'preview' : 'dev') +
      ' -- --host 127.0.0.1 --port ' +
      port +
      ' --strictPort',
    url: baseURL,
    reuseExistingServer: !preview,
  },
})
