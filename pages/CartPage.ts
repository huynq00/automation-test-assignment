import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CartRow {
  root: Locator;
  name: Locator;
  price: Locator;
  quantity: Locator;
  total: Locator;
  deleteButton: Locator;
}

/** /view_cart — shopping cart table. */
export class CartPage extends BasePage {
  protected readonly path = '/view_cart';

  readonly cartTable: Locator;
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  /** Modal shown when a guest clicks "Proceed To Checkout". */
  readonly checkoutLoginModal: Locator;

  constructor(page: Page) {
    super(page);
    this.cartTable = page.locator('#cart_info_table');
    this.rows = this.cartTable.locator('tbody tr');
    this.emptyCartMessage = page.locator('#empty_cart');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutLoginModal = page.locator('#checkoutModal');
  }

  /** Row locators for one product. The site gives each row `id="product-{id}"`. */
  row(productId: number): CartRow {
    const root = this.cartTable.locator(`#product-${productId}`);
    return {
      root,
      name: root.locator('.cart_description h4 a'),
      price: root.locator('.cart_price p'),
      quantity: root.locator('.cart_quantity button'),
      total: root.locator('.cart_total_price'),
      deleteButton: root.locator('.cart_quantity_delete'),
    };
  }

  /** Removes one product via the ✕ button; the row is removed by AJAX, without a reload. */
  async removeProduct(productId: number): Promise<void> {
    await this.waitForPageReady();
    const row = this.row(productId);
    await row.deleteButton.click();
    await row.root.waitFor({ state: 'detached' });
  }

  async proceedToCheckout(): Promise<void> {
    await this.waitForPageReady();
    await this.proceedToCheckoutButton.click();
  }
}
