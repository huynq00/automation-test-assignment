import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /product_details/{id} — lets the user choose a quantity before adding. */
export class ProductDetailPage extends BasePage {
  protected path = '/product_details/1';

  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    const info = page.locator('.product-information');
    this.productName = info.getByRole('heading', { level: 2 });
    this.productPrice = info.locator('span > span');
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = info.getByRole('button', { name: 'Add to cart' });
    this.viewCartLink = page.locator('#cartModal').getByRole('link', { name: 'View Cart' });
  }

  async openProduct(productId: number): Promise<void> {
    this.path = `/product_details/${productId}`;
    await this.open();
  }

  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.waitForPageReady();
    await this.quantityInput.fill(String(quantity));
    await this.addToCartButton.click();
  }
}
