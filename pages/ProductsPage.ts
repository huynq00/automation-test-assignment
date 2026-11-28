import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** /products — product grid + the "Added!" modal shown after Add to cart. */
export class ProductsPage extends BasePage {
  protected readonly path = '/products';

  readonly allProductsHeading: Locator;
  readonly cartModal: Locator;
  readonly cartModalTitle: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.cartModal = page.locator('#cartModal');
    this.cartModalTitle = this.cartModal.getByRole('heading', { name: 'Added!' });
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
  }

  /**
   * The visible card of a product. Each product has TWO "Add to cart" links
   * (one in the card, one in the hover overlay) — we scope to `.productinfo`
   * so the locator is unique and never hits the hidden overlay.
   */
  productCard(productId: number): Locator {
    return this.page.locator('.productinfo').filter({ has: this.page.locator(`[data-product-id="${productId}"]`) });
  }

  productName(productId: number): Locator {
    return this.productCard(productId).locator('p');
  }

  productPrice(productId: number): Locator {
    return this.productCard(productId).locator('h2');
  }

  async addToCart(productId: number): Promise<void> {
    await this.waitForPageReady();
    await this.productCard(productId).locator(`a.add-to-cart[data-product-id="${productId}"]`).click();
    // AJAX call: the modal opens only once the server has stored the item.
    await this.cartModal.waitFor({ state: 'visible' });
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.cartModal.waitFor({ state: 'hidden' });
  }

  async viewCartFromModal(): Promise<void> {
    await this.viewCartLink.click();
  }
}
