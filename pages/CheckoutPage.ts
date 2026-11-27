import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface AddressBlock {
  root: Locator;
  fullName: Locator;
  /** company, address1, address2 — rendered as three `.address_address1` items */
  addressLines: Locator;
  cityStateZip: Locator;
  country: Locator;
  phone: Locator;
}

/** /checkout — "Address Details" + "Review Your Order" + comment + Place Order. */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout';

  readonly addressDetailsHeading: Locator;
  readonly reviewOrderHeading: Locator;
  readonly deliveryAddress: AddressBlock;
  readonly billingAddress: AddressBlock;
  readonly orderRows: Locator;
  readonly totalAmount: Locator;
  readonly commentTextarea: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
    this.reviewOrderHeading = page.getByRole('heading', { name: 'Review Your Order' });
    this.deliveryAddress = this.addressBlock(page.locator('#address_delivery'));
    this.billingAddress = this.addressBlock(page.locator('#address_invoice'));
    this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.totalAmount = page
      .locator('#cart_info tr')
      .filter({ hasText: 'Total Amount' })
      .locator('.cart_total_price');
    this.commentTextarea = page.locator('#ordermsg textarea');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  orderRow(productId: number): Locator {
    return this.page.locator('#cart_info').locator(`#product-${productId}`);
  }

  async placeOrder(comment: string): Promise<void> {
    await this.commentTextarea.fill(comment);
    await this.placeOrderButton.click();
  }

  private addressBlock(root: Locator): AddressBlock {
    return {
      root,
      fullName: root.locator('.address_firstname'),
      addressLines: root.locator('.address_address1'),
      cityStateZip: root.locator('.address_city'),
      country: root.locator('.address_country_name'),
      phone: root.locator('.address_phone'),
    };
  }
}

