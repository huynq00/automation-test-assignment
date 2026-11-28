import { expect, test } from '../../fixtures/test-fixtures';
import products from '../../test-data/products.json';
import { formatPrice, parsePrice } from '../../utils/price';

/**
 * Boundary Value Analysis on the quantity field of the product detail page.
 *
 * The input declares `min="1"` (no maximum), so the lower boundary is 1:
 *
 *        invalid            │          valid
 *   ... -1        0         │    1         2  ...
 *                     boundary ┘
 *
 * Valid values must be added with a correct line total.
 * Invalid values must NOT end up in the cart. They currently do (BUG-AE-02):
 * the input is not inside a <form>, so the browser never enforces `min`, and
 * the server accepts the value. Those cases are marked `test.fail()`: the suite
 * stays green while the bug exists and turns red once it is fixed.
 */
test.describe('Cart quantity boundaries', { tag: ['@cart', '@boundary'] }, () => {
  const product = products.blueTop;

  for (const quantity of [1, 2]) {
    test(`TC-18 valid quantity ${quantity} is added with the correct total`, async ({
      productDetailPage,
      cartPage,
    }) => {
      await productDetailPage.openProduct(product.id);
      await productDetailPage.addToCartWithQuantity(quantity);
      await productDetailPage.viewCartLink.click();

      const row = cartPage.row(product.id);
      await expect(cartPage.rows).toHaveCount(1);
      await expect(row.quantity).toHaveText(String(quantity));
      await expect(row.total).toHaveText(formatPrice(parsePrice(product.price) * quantity));
    });
  }

  for (const quantity of [0, -1]) {
    test(
      `TC-19 invalid quantity ${quantity} is rejected`,
      {
        tag: '@negative',
        annotation: {
          type: 'known-bug',
          description:
            'BUG-AE-02: quantity <= 0 is accepted and added to the cart ' +
            '(0 gives a Rs. 0 line, -1 gives a negative total of Rs. -500).',
        },
      },
      async ({ productDetailPage, cartPage }) => {
        await productDetailPage.openProduct(product.id);
        await productDetailPage.addToCartWithQuantity(quantity);
        await cartPage.open();
        // Precondition, checked BEFORE test.fail(): the add-to-cart call completed
        // (modal awaited above) and the real cart page was served.
        await expect(cartPage.cartTable.or(cartPage.emptyCartMessage).first()).toBeVisible();

        test.fail();
        // Expected: nothing was added, so the cart is still empty.
        await expect(cartPage.rows).toHaveCount(0, { timeout: 3_000 });
        await expect(cartPage.emptyCartMessage).toBeVisible({ timeout: 3_000 });
      },
    );
  }
});
