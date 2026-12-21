import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';

import { test } from '../../../../tests/base';

const component = 'gcds-ext-mws-most-requested';

test.describe('gcds-ext-mws-most-requested', () => {
  test('renders', async ({ page }) => {
    const hosts = page.locator(
      'gcds-ext-mws-most-requested, gcds-ext-mws-most-requested-item',
    );

    for (let index = 0; index < (await hosts.count()); index += 1) {
      await expect(hosts.nth(index)).toHaveClass('hydrated');
    }
  });

  test('no home detection', async ({ page }) => {
    await page.evaluate(tagName => {
      document.documentElement.className = '';
      document.body.replaceChildren();
      document.body.className = ['home', ['page-type', 'nav'].join('-')].join(' ');
      document.body.innerHTML = `
        <${tagName} heading="Most requested">
          <gcds-ext-mws-most-requested-item href="/services">Services</gcds-ext-mws-most-requested-item>
        </${tagName}>`;
    }, component);

    const host = page.locator(component);
    const attributeName = ['data', 'gcds', 'frame'].join('-');
    await expect(host).not.toHaveAttribute(attributeName);
    await expect(host.locator('ul > li')).toHaveCount(1);
  });

  test('two items', async ({ page }) => {
    await page.evaluate(tagName => {
      document.documentElement.className = '';
      document.body.className = '';
      document.body.innerHTML = `
        <${tagName} heading="Filtered services">
          <gcds-ext-mws-most-requested-item href="/valid-content">
            Valid content
          </gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/valid-text" text="Valid text">
          </gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item>Missing href</gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/missing-content">
          </gcds-ext-mws-most-requested-item>
        </${tagName}>`;
    }, component);

    const host = page.locator(component);
    await expect(host).toHaveAttribute('data-gcds-item-count', '2');
    await expect(host.locator('ul > li')).toHaveCount(2);
    await expect(host.locator('ul')).toHaveClass('two-items');
  });

  test('stacked', async ({ page }) => {
    await page.evaluate(tagName => {
      document.body.className = '';
      document.body.innerHTML = `
        <div id="stack">
          <${tagName} heading="First"></${tagName}>
          <${tagName} heading="Second"></${tagName}>
        </div>`;
    }, component);

    const hosts = page.locator('#stack').locator(component);
    await expect(hosts.first()).toHaveAttribute('data-gcds-stacked', '');
    await expect(hosts.nth(1)).not.toHaveAttribute('data-gcds-stacked');
  });

  test('late stacked insertion', async ({ page }) => {
    await page.evaluate(tagName => {
      document.body.className = '';
      document.body.innerHTML = `<div id="dynamic-stack"><${tagName} heading="First"></${tagName}></div>`;
    }, component);

    const hosts = page.locator('#dynamic-stack').locator(component);
    const first = hosts.first();
    await expect(first).not.toHaveAttribute('data-gcds-stacked');

    await page.evaluate(tagName => {
      const second = document.createElement(tagName);
      second.setAttribute('heading', 'Second');
      document.querySelector('#dynamic-stack')?.append(second);
    }, component);

    await expect(first).toHaveAttribute('data-gcds-stacked', '');
    await expect(hosts).toHaveCount(2);
    await expect(hosts.last()).not.toHaveAttribute('data-gcds-stacked');
  });

  test('misnested guard', async ({ page }) => {
    await page.evaluate(tagName => {
      document.body.className = '';
      document.body.innerHTML = `
        <div class="container">
          <${tagName} id="misnested" heading="Wrong container"></${tagName}>
        </div>
        <div class="container responsivegrid">
          <${tagName} id="valid-nesting" heading="Right container"></${tagName}>
        </div>`;
    }, component);

    await expect(page.locator('#misnested')).toHaveAttribute('data-gcds-misnested', '');
    await expect(page.locator('#valid-nesting')).not.toHaveAttribute('data-gcds-misnested');
  });

  test('hide heading', async ({ page }) => {
    await page.evaluate(tagName => {
      document.body.className = '';
      document.body.innerHTML = `
        <${tagName} id="hidden-heading" heading="Hidden heading" hide-heading></${tagName}>
        <${tagName} id="visible-heading" heading="Visible heading"></${tagName}>`;
    }, component);

    const hiddenHeading = page.locator('#hidden-heading').locator('gcds-sr-only');
    expect(
      await hiddenHeading.evaluate(
        element => (element as HTMLElement & { tag: string }).tag,
      ),
    ).toBe('h2');
    await expect(hiddenHeading).toContainText('Hidden heading');
    await expect(
      page.locator('#hidden-heading').locator('section > .container > h2'),
    ).toHaveCount(0);

    const visibleHeading = page
      .locator('#visible-heading')
      .locator('section > .container > h2');
    await expect(visibleHeading).toHaveText('Visible heading');
    await expect(page.locator('#visible-heading').locator('gcds-sr-only')).toHaveCount(0);
  });

  test('list semantics and projected language', async ({ page }) => {
    const host = page.locator(component);
    await expect(host).toHaveAttribute('data-gcds-item-count', '3');
    await expect(host.locator('ul > li')).toHaveCount(3);

    const accountLink = page.locator('#account').locator('a');
    await expect(accountLink).toHaveAttribute('href', '/my-account');
    await expect(page.locator('#account')).toContainText('Sign in to Mon dossier');

    const projection = await accountLink
      .locator('slot')
      .evaluate((slot: HTMLSlotElement) => {
        const assignedNodes = slot.assignedNodes({ flatten: true });
        const frenchText = assignedNodes.find(
          (node): node is Element =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node as Element).matches('span[lang="fr"]'),
        );

        return {
          lang: frenchText?.getAttribute('lang'),
          text: assignedNodes
            .map(node => node.textContent)
            .join('')
            .replace(/\s+/g, ' ')
            .trim(),
        };
      });

    expect(projection).toEqual({ lang: 'fr', text: 'Sign in to Mon dossier' });
  });

  test('keyboard focus', async ({ page }) => {
    const hrefs = ['/services/benefits', '/services/taxes', '/my-account'];

    for (const href of hrefs) {
      await page.keyboard.press('Tab');
      const focusedHref = await page.evaluate(() => {
        const host = document.activeElement;
        return host?.shadowRoot?.activeElement?.getAttribute('href');
      });

      expect(focusedHref).toBe(href);
    }
  });

  test('selected accessibility rules', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withRules([
        'color-contrast',
        'link-name',
        'list',
        'listitem',
        'heading-order',
      ])
      .analyze();

    expect(results.violations).toHaveLength(0);
  });
});
