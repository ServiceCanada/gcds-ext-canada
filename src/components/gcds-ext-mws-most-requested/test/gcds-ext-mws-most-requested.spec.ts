import { newSpecPage } from '@stencil/core/testing';
import { MockElement } from '@stencil/core/mock-doc';
import { GcdsExtMwsMostRequested } from '../gcds-ext-mws-most-requested';
import { GcdsExtMwsMostRequestedItem } from '../../gcds-ext-mws-most-requested-item/gcds-ext-mws-most-requested-item';

const components = [
  GcdsExtMwsMostRequested,
  GcdsExtMwsMostRequestedItem,
];

beforeAll(() => {
  Object.defineProperty(MockElement.prototype, 'toggleAttribute', {
    configurable: true,
    value(name: string, force?: boolean) {
      const shouldAdd = force ?? !this.hasAttribute(name);

      if (shouldAdd) {
        this.setAttribute(name, '');
      } else {
        this.removeAttribute(name);
      }

      return shouldAdd;
    },
  });
});

afterAll(() => {
  delete (MockElement.prototype as unknown as Record<string, unknown>).toggleAttribute;
});

describe('gcds-ext-mws-most-requested', () => {
  it('renders with its heading and items', async () => {
    const { root } = await newSpecPage({
      components,
      html: `
        <gcds-ext-mws-most-requested heading="Most requested">
          <gcds-ext-mws-most-requested-item href="/benefits">Benefits</gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/taxes">Taxes</gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/account">Account</gcds-ext-mws-most-requested-item>
        </gcds-ext-mws-most-requested>
      `,
    });

    expect(root).toEqualHtml(`
      <gcds-ext-mws-most-requested data-gcds-item-count="3" heading="Most requested">
        <mock:shadow-root>
          <section class="gcds-ext-mws-most-requested">
            <div class="container">
              <h2>
                <slot name="heading">Most requested</slot>
              </h2>
              <ul>
                <li><slot name="most-requested-item-0"></slot></li>
                <li><slot name="most-requested-item-1"></slot></li>
                <li><slot name="most-requested-item-2"></slot></li>
              </ul>
            </div>
          </section>
        </mock:shadow-root>
        <gcds-ext-mws-most-requested-item href="/benefits" slot="most-requested-item-0">
          <mock:shadow-root><a href="/benefits"><slot></slot></a></mock:shadow-root>
          Benefits
        </gcds-ext-mws-most-requested-item>
        <gcds-ext-mws-most-requested-item href="/taxes" slot="most-requested-item-1">
          <mock:shadow-root><a href="/taxes"><slot></slot></a></mock:shadow-root>
          Taxes
        </gcds-ext-mws-most-requested-item>
        <gcds-ext-mws-most-requested-item href="/account" slot="most-requested-item-2">
          <mock:shadow-root><a href="/account"><slot></slot></a></mock:shadow-root>
          Account
        </gcds-ext-mws-most-requested-item>
      </gcds-ext-mws-most-requested>
    `);
  });

  it('renders a visually hidden h2 heading', async () => {
    const { root } = await newSpecPage({
      components,
      html: '<gcds-ext-mws-most-requested heading="Most requested" hide-heading></gcds-ext-mws-most-requested>',
    });

    expect(root.shadowRoot.querySelector('gcds-sr-only')).toEqualHtml(`
      <gcds-sr-only tag="h2">
        <slot name="heading">Most requested</slot>
      </gcds-sr-only>
    `);
    expect(root.shadowRoot.querySelector('h2')).toBeNull();
  });

  it('renders custom heading slot content', async () => {
    const { root } = await newSpecPage({
      components,
      html: `
        <gcds-ext-mws-most-requested heading="Fallback heading">
          <span slot="heading" lang="fr">En demande</span>
        </gcds-ext-mws-most-requested>
      `,
    });

    expect(root).toEqualHtml(`
      <gcds-ext-mws-most-requested data-gcds-item-count="0" heading="Fallback heading">
        <mock:shadow-root>
          <section class="gcds-ext-mws-most-requested">
            <div class="container">
              <h2><slot name="heading">Fallback heading</slot></h2>
              <ul></ul>
            </div>
          </section>
        </mock:shadow-root>
        <span lang="fr" slot="heading">En demande</span>
      </gcds-ext-mws-most-requested>
    `);
  });

  it('uses the item text property when its slot is empty', async () => {
    const { root } = await newSpecPage({
      components,
      html: '<gcds-ext-mws-most-requested-item href="/taxes" text="Taxes"></gcds-ext-mws-most-requested-item>',
    });

    expect(root).toEqualHtml(`
      <gcds-ext-mws-most-requested-item href="/taxes" text="Taxes">
        <mock:shadow-root>
          <a href="/taxes">
            <slot></slot>
            Taxes
          </a>
        </mock:shadow-root>
      </gcds-ext-mws-most-requested-item>
    `);
  });

  it('does not count an item without an href', async () => {
    const { root } = await newSpecPage({
      components,
      html: `
        <gcds-ext-mws-most-requested heading="Most requested">
          <gcds-ext-mws-most-requested-item>Missing link</gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/benefits">Benefits</gcds-ext-mws-most-requested-item>
        </gcds-ext-mws-most-requested>
      `,
    });

    expect(root.getAttribute('data-gcds-item-count')).toBe('1');
    expect(root.shadowRoot.querySelectorAll('li')).toHaveLength(1);
  });

  it('adds the two-items list class for exactly two valid items', async () => {
    const { root } = await newSpecPage({
      components,
      html: `
        <gcds-ext-mws-most-requested heading="Most requested">
          <gcds-ext-mws-most-requested-item href="/benefits">Benefits</gcds-ext-mws-most-requested-item>
          <gcds-ext-mws-most-requested-item href="/taxes" text="Taxes"></gcds-ext-mws-most-requested-item>
        </gcds-ext-mws-most-requested>
      `,
    });

    expect(root.getAttribute('data-gcds-item-count')).toBe('2');
    expect(root.shadowRoot.querySelector('ul')).toHaveClass('two-items');
    expect(root.shadowRoot.querySelectorAll('ul > li')).toHaveLength(2);
  });
});
