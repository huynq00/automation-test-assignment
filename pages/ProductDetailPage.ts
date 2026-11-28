import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /product_details/{id} — lets the user choose a quantity before adding. */
export class ProductDetailPage extends BasePage {
  protected path = '/product_details/1';

  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly cartModal: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    const info = page.locator('.product-information');
    this.productName = info.getByRole('heading', { level: 2 });
    this.productPrice = info.locator('span > span');
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = info.getByRole('button', { name: 'Add to cart' });
    this.cartModal = page.locator('#cartModal');
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
  }

  async openProduct(productId: number): Promise<void> {
    this.path = `/product_details/${productId}`;
    await this.open();
  }

  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.waitForPageReady();
    await this.quantityInput.fill(String(quantity));
    await this.addToCartButton.click();
    // "Add to cart" is an AJAX call; the modal opens in its success callback.
    // Waiting for it guarantees the server has stored the item before the
    // caller navigates away (navigating earlier aborts the request).
    await this.cartModal.waitFor({ state: 'visible' });
  }
}
