import { expect, devices } from '@playwright/test';
import { matchers, createConfig } from '@stencil/playwright';
import { defineCoverageReporterConfig } from '@bgotink/playwright-coverage';
import path from 'path';

expect.extend(matchers);

const isCoverageEnabled = process.env.PW_COVERAGE === '1';

export default createConfig({
  retries: 1,
  testDir: './src',
  testMatch: '**/*.e2e.ts',
  timeout: 20000,
  reporter: [
    ['html'],
    [
      '@bgotink/playwright-coverage',
      defineCoverageReporterConfig({
        sourceRoot: __dirname,
        resultDir: path.join(__dirname, 'coverage/e2e'),
        reports: isCoverageEnabled
          ? [['html'], ['lcovonly', { file: 'coverage.lcov' }]]
          : ['none'],
        exclude: ['www', 'www/@stencil/core'],
      }),
    ],
  ],
  use: {
    baseURL: 'http://localhost:3333',
    trace: 'on-first-retry',
  },

  // Build and serve the compiled component library for browser tests.
  webServer: {
    command: 'npm run build && npx http-server www -p 3333 -s',
    url: 'http://localhost:3333',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
