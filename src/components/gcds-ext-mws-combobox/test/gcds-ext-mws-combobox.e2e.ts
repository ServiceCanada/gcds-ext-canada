import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';
import { renderTestPage } from '../../../../tests/helpers';

const options = '[{"apple":"Apple"},{"banana":"Banana"},{"orange":"Orange"}]';
const baseAttributes = `label="Fruit" name="fruit" input-id="fruit" options='${options}'`;

test.describe('gcds-ext-mws-combobox', () => {
  test('renders its label, input id, name, and option list', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes}></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    const input = element.locator('input');

    await expect(element).toHaveClass('hydrated');
    await expect(element.locator('gcds-label')).toContainText('Fruit');
    await expect(input).toHaveAttribute('id', 'fruit');
    await expect(element).toHaveJSProperty('name', 'fruit');
    await input.focus();
    await expect(element.locator('[role="option"]')).toHaveText(['Apple', 'Banana', 'Orange']);
  });

  test('hides the label accessibly and renders a hint', async ({ page }) => {
    await renderTestPage(page, `
      <gcds-ext-mws-combobox ${baseAttributes} hide-label hint="Choose one or more fruits"></gcds-ext-mws-combobox>
    `);

    const element = page.locator('gcds-ext-mws-combobox');
    const input = element.locator('input');

    await expect(element.locator('gcds-label')).toHaveAttribute('hide-label');
    await expect(element.locator('gcds-hint')).toContainText('Choose one or more fruits');
    await expect(input).toHaveAttribute('aria-describedby', /hint-fruit/);
  });

  test('marks required fields and exposes the required validity state', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes} required></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    const input = element.locator('input');

    await expect(element.locator('gcds-label')).toContainText('required');
    await expect(input).toHaveAttribute('aria-required', 'true');
    expect(await element.evaluate((el: any) => el.validity.valueMissing)).toBe(true);
    expect(await element.evaluate((el: any) => el.checkValidity())).toBe(false);
  });

  test('renders a supplied error message and invalid state', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes} error-message="Choose a fruit"></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    await expect(element.locator('gcds-error-message')).toContainText('Choose a fruit');
    await expect(element.locator('input')).toHaveAttribute('aria-invalid', 'true');
  });

  test('disables the input and its selection tags', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes} disabled></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    await expect(element).toHaveAttribute('disabled', '');
    await expect(element.locator('input')).toBeDisabled();
    await element.locator('input').evaluate((input: HTMLInputElement) => input.focus());
    await expect(element.locator('input')).not.toBeFocused();
  });

  test('supports autofocus and the form property', async ({ page }) => {
    await renderTestPage(page, `
      <form id="fruit-form"></form>
      <gcds-ext-mws-combobox ${baseAttributes} form="fruit-form" autofocus></gcds-ext-mws-combobox>
    `);

    const input = page.locator('gcds-ext-mws-combobox input');
    await expect(input).toHaveAttribute('form', 'fruit-form');
    await expect(input).toBeFocused();
  });

  test('shows the select all option when enabled', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes} enable-select-all></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    await element.locator('input').focus();
    await expect(element.locator('[role="option"]')).toHaveText(['Select all options', 'Apple', 'Banana', 'Orange']);
  });

  test('accepts initial value and selectedOptions properties', async ({ page }) => {
    await renderTestPage(page, `
      <gcds-ext-mws-combobox id="by-value" ${baseAttributes} value="banana"></gcds-ext-mws-combobox>
      <gcds-ext-mws-combobox id="by-options" ${baseAttributes}></gcds-ext-mws-combobox>
    `);

    const byValue = page.locator('#by-value');
    const byOptions = page.locator('#by-options');
    await byOptions.evaluate((el: any) => {
      el.selectedOptions = [{ value: 'orange', label: 'Orange' }];
    });

    // `value` is a string or string-array property; selection can also be set
    // directly with the selectedOptions property.
    await expect(byValue).toHaveJSProperty('value', 'banana');
    await expect(byOptions.locator('button[part="tag"]')).toContainText('Orange');
  });

  test('uses validateOn and validator properties when validation runs', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes} validate-on="other"></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    await element.evaluate((el: any) => {
      el.validator = [{
        validate: () => ({ valid: false, reason: { en: 'Custom validation failed', fr: 'Échec de validation' } }),
      }];
    });
    await expect(element).toHaveJSProperty('validateOn', 'other');
    await element.evaluate((el: any) => el.validate());
    await expect(element.locator('gcds-error-message')).toContainText('Custom validation failed');
  });

  test('updates options and selectedOptions when their properties change', async ({ page }) => {
    await renderTestPage(page, `<gcds-ext-mws-combobox ${baseAttributes}></gcds-ext-mws-combobox>`);

    const element = page.locator('gcds-ext-mws-combobox');
    await element.evaluate((el: any) => {
      el.options = [{ pear: 'Pear' }, { plum: 'Plum' }];
    });
    await element.locator('input').focus();
    await expect(element.locator('[role="option"]')).toHaveText(['Pear', 'Plum']);

    await element.evaluate((el: any) => {
      el.selectedOptions = [{ value: 'plum', label: 'Plum' }];
    });
    await expect(element.locator('button[part="tag"]')).toContainText('Plum');
    expect(await element.evaluate((el: any) => el.validity.valid)).toBe(true);
  });
});
