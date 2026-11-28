import { expect, test } from '../../fixtures/test-fixtures';
import products from '../../test-data/products.json';

/**
 * Cart state transitions beyond "add":
 *   2 items → remove one → 1 item → remove last → empty cart.
 */
test.describe('Cart management', { tag: '@cart' }, () => {
  const { blueTop, menTshirt } = products;

  test('TC-17 removing products updates the cart and shows the empty-cart message', async ({
    productsPage,
    cartPage,
  }) => {
    await test.step('Add 2 products', async () => {
      await productsPage.open();
      await productsPage.addToCart(blueTop.id);
      await productsPage.continueShopping();
      await productsPage.addToCart(menTshirt.id);
      await productsPage.viewCartFromModal();
      await expect(cartPage.rows).toHaveCount(2);
      await expect(cartPage.emptyCartMessage).toBeHidden();
    });

    await test.step(`Remove "${blueTop.name}": only "${menTshirt.name}" remains`, async () => {
      await cartPage.removeProduct(blueTop.id);
      await expect(cartPage.rows).toHaveCount(1);
      await expect(cartPage.row(blueTop.id).root).toHaveCount(0);
      await expect(cartPage.row(menTshirt.id).name).toHaveText(menTshirt.name);
      await expect(cartPage.emptyCartMessage).toBeHidden();
    });

    await test.step('Remove the last product: cart is empty', async () => {
      await cartPage.removeProduct(menTshirt.id);
      await expect(cartPage.rows).toHaveCount(0);
      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.emptyCartMessage).toContainText('Cart is empty!');
    });

    await test.step('Removal is persisted on the server, not only in the DOM', async () => {
      await cartPage.page.reload();
      await expect(cartPage.rows).toHaveCount(0);
      await expect(cartPage.emptyCartMessage).toBeVisible();
    });
  });
});
