import { test as base, type Page } from '@playwright/test';
import path from 'path';

export const test = base.extend({
  page: async ({ page }: { page: Page }, use, testInfo) => {
    const testFileName = path.basename(testInfo.file);
    const componentName = testFileName.replace('.visual.ts', '');
    const fixtureName = testFileName.replace('.visual.ts', '.visual.html');

    await page.goto(`/components/${componentName}/test/${fixtureName}`, {
      waitUntil: 'domcontentloaded',
    });

    await Promise.race([
      page.evaluate(() => document.fonts.ready),
      page.waitForTimeout(10000),
    ]);

    await page.waitForFunction(
      () => {
        const components = Array.from(
          document.querySelectorAll('.preview-component *'),
        ).filter(element =>
          element.tagName.toLowerCase().startsWith('gcds-'),
        );

        return (
          components.length > 0 &&
          components.every(element => element.classList.contains('hydrated'))
        );
      },
      undefined,
      { timeout: 30000 },
    );

    await Promise.race([
      page.evaluate(() =>
        document.fonts
          .load('1em "gcds-icons"')
          .then(() => document.fonts.ready),
      ),
      page.waitForTimeout(10000),
    ]);

    await use(page);
  },
});
