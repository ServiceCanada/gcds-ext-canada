import { expect } from '@playwright/test';
import { test } from '../../../../tests/base.visual';

test.describe('gcds-ext-mws-most-requested', () => {
  for (const variant of [
    'default',
    'two-items',
    'hide-heading',
    'stacked',
    'french',
  ]) {
    test(variant, async ({ page }) => {
      await expect(
        page.locator(`[data-variant="${variant}"] .preview-component`),
      ).toHaveScreenshot(`${variant}.png`);
    });
  }
});
