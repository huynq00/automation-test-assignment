import type { Locator } from '@playwright/test';
import { expect, test } from '../../fixtures/test-fixtures';
import payment from '../../test-data/payment.json';
import products from '../../test-data/products.json';
import type { PaymentCard } from '../../test-data/types';
import { fieldValidity } from '../../utils/form-validation';

/**
 * Equivalence partitioning of the payment form: every field is required, so
 * "one field empty, all others valid" gives one invalid class per field.
 * The browser blocks the submit (HTML5 `required`), so for each class the test
 * asserts the field's ValidityState and that no order was placed.
 *
 * One test with a step per class: reaching the payment form needs a login, a
 * cart and a checkout, which is costly to repeat five times on a shared site.
 */
test.describe('Payment form validation', { tag: ['@checkout', '@negative'] }, () => {
  test('TC-36 payment is blocked when any required card field is empty', async ({
    page,
    loginPage,
    productsPage,
    cartPage,
    checkoutPage,
    paymentPage,
    registeredUser,
  }) => {
    await test.step('Reach the payment form: login, add a product, place order', async () => {
      await loginPage.open();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
      await productsPage.open();
      await productsPage.addToCart(products.blueTop.id);
      await productsPage.viewCartFromModal();
      await cartPage.proceedToCheckout();
      await checkoutPage.placeOrder('Payment validation test - no order is expected.');
      await expect(page).toHaveURL(/\/payment$/);
    });

    const fields: Record<keyof PaymentCard, Locator> = {
      nameOnCard: paymentPage.nameOnCardInput,
      cardNumber: paymentPage.cardNumberInput,
      cvc: paymentPage.cvcInput,
      expiryMonth: paymentPage.expiryMonthInput,
      expiryYear: paymentPage.expiryYearInput,
    };

    for (const [key, input] of Object.entries(fields) as [keyof PaymentCard, Locator][]) {
      await test.step(`Empty ${key}: submit is blocked`, async () => {
        await paymentPage.fillCard({ ...payment.validCard, [key]: '' });
        await paymentPage.payButton.click();

        const validity = await fieldValidity(input);
        expect(validity.valueMissing, `${key} must be reported as missing`).toBe(true);
        await expect(page, 'no order may be placed').toHaveURL(/\/payment$/);
        await expect(paymentPage.orderPlacedHeading).toBeHidden();
      });
    }
  });
});
