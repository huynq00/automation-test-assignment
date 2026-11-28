import { expect, test } from '../../fixtures/test-fixtures';

/**
 * Decision table for entering checkout. Two conditions, four rules:
 *
 * | Rule | Logged in | Cart has items | Expected result                                   | Test        |
 * |------|-----------|----------------|---------------------------------------------------|-------------|
 * | R1   | no        | no             | "Cart is empty!", no Proceed To Checkout button   | TC-33       |
 * | R2   | no        | yes            | Proceed opens the "Register / Login" modal        | TC-12       |
 * | R3   | yes       | no             | "Cart is empty!", no Proceed To Checkout button   | TC-34       |
 * |      |           |                | and /checkout must not offer "Place Order"        | TC-35 (bug) |
 * | R4   | yes       | yes            | Checkout page with address and order review       | TC-11       |
 */
test.describe('Checkout preconditions (decision table)', { tag: ['@checkout', '@negative'] }, () => {
  test('TC-33 R1: guest with an empty cart cannot start checkout', async ({ cartPage }) => {
    await cartPage.open();

    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.rows).toHaveCount(0);
    await expect(cartPage.proceedToCheckoutButton).toHaveCount(0);
  });

  test.describe('logged-in user with an empty cart', () => {
    test.beforeEach(async ({ loginPage, registeredUser }) => {
      await loginPage.open();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
    });

    test('TC-34 R3: the cart page offers no way to checkout', async ({ cartPage }) => {
      await cartPage.open();

      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.rows).toHaveCount(0);
      await expect(cartPage.proceedToCheckoutButton).toHaveCount(0);
    });

    test(
      'TC-35 R3: opening /checkout directly does not allow placing an empty order',
      {
        annotation: {
          type: 'known-bug',
          description:
            'BUG-AE-05: /checkout with an empty cart shows "Total Amount Rs. 0" and an active "Place Order" link.',
        },
      },
      async ({ checkoutPage }) => {
        await checkoutPage.open();
        // Preconditions before test.fail(): the real checkout page was served and the cart is empty.
        await expect(checkoutPage.reviewOrderHeading).toBeVisible();
        await expect(checkoutPage.orderRows).toHaveCount(0);

        test.fail();
        await expect(checkoutPage.placeOrderButton, 'an empty order must not be placeable').toHaveCount(0, {
          timeout: 3_000,
        });
      },
    );
  });
});
