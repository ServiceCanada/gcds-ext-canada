import { Component, Prop, h, Element, Watch } from '@stencil/core';

/**
 * @slot heading - Custom heading content.
 * @slot - Service items displayed in the grid. Provide one or more `gcds-ext-mws-services-item` elements.
 */
@Component({
  tag: 'gcds-ext-mws-services',
  styleUrl: 'gcds-ext-mws-services.css',
  shadow: true,
})
export class GcdsExtMwsServices {
  @Element() host!: HTMLElement;

  /**
   * Mandatory - Heading text
   */
  @Prop() heading?: string;

  /**
   * Hide the Heading visually.
   */
  @Prop() hideHeading?: boolean = false;

  /**
   * Number of columns to distribute items across.
   * Allowed values: 1, 2, 3.
   */
  @Prop({ mutable: true }) columns: 1 | 2 | 3 = 3;

  @Watch('columns')
  validateColumns(newValue: number) {
    if (![1, 2, 3].includes(Number(newValue))) {
      console.warn(
        `[gcds-ext-mws-services] Invalid value "${newValue}" provided for "columns". Falling back to 3.`,
      );
      this.columns = 3;
    }
  }

  componentWillLoad() {
    this.validateColumns(this.columns);
  }

  componentDidLoad() {
    const hasServiceItem = Array.from(this.host.children).some(
      child => child.tagName.toLowerCase() === 'gcds-ext-mws-services-item',
    );

    if (!hasServiceItem) {
      console.warn(
        '[gcds-ext-mws-services] No direct gcds-ext-mws-services-item children were found. Add at least one service item to populate the grid.',
      );
    }
  }

  private getGridColumns() {
    const tabletCols = Math.min(this.columns, 2);
    const tablet = Array(tabletCols).fill('1fr').join(' ');

    const desktop = Array(this.columns).fill('1fr').join(' ');

    return { tablet, desktop };
  }

  private renderHeading() {
    const hide = this.hideHeading === true;

    if (hide) {
      return (
        <gcds-sr-only tag="h2">
          <slot name="heading">{this.heading}</slot>
        </gcds-sr-only>
      );
    }

    return (
      <gcds-heading tag="h2" margin-top="0">
        <slot name="heading">{this.heading}</slot>
      </gcds-heading>
    );
  }

  render() {
    const { tablet, desktop } = this.getGridColumns();

    return (
      <div class="gcds-ext-mws-services">
        {this.renderHeading()}
        <gcds-grid
          columns="1fr"
          columns-tablet={tablet}
          columns-desktop={desktop}
        >
          <slot />
        </gcds-grid>
      </div>
    );
  }
}
