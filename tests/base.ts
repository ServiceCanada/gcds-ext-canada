import { test as base } from '@stencil/playwright';
import { devices } from '@playwright/test';
import { mixinFixtures as mixinCoverage } from '@bgotink/playwright-coverage';
import path from 'path';

const componentTest = base.extend({
  page: async ({ page }, use, testInfo) => {
    const testFileName = path.basename(testInfo.file);
    const componentName = testFileName.replace('.e2e.ts', '');
    const fixtureName = testFileName.replace('.e2e.ts', '.e2e.html');

    await page.goto(`/components/${componentName}/test/${fixtureName}`, {
      waitUntil: 'domcontentloaded',
    });

    await page.waitForFunction((tagName) => {
      const host = document.querySelector(tagName);
      return !!host?.shadowRoot;
    }, componentName);

    await use(page);
  },
});

export const test = mixinCoverage(componentTest);

export const testMobile = mixinCoverage(
  componentTest.extend({
    contextOptions: {
      ...devices['LG Optimus L70'],
    },
  }),
);

export const testTablet = mixinCoverage(
  componentTest.extend({
    contextOptions: {
      ...devices['Galaxy Tab S9'],
    },
  }),
);
