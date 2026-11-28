import { expect, test } from '../../fixtures/test-fixtures';
import payment from '../../test-data/payment.json';
import products from '../../test-data/products.json';
import type { User } from '../../test-data/types';
import type { AddressBlock } from '../../pages/CheckoutPage';
import { formatPrice, parsePrice } from '../../utils/price';

/**
 * TASK 4 — Checkout Flow
 * Login → Add product → Checkout → Verify Address → Place order → Verify order placed successfully.
 */
test.describe('Checkout', { tag: '@checkout' }, () => {
  const { blueTop, menTshirt } = products;
  const orderItems = [blueTop, menTshirt];
  const expectedTotal = formatPrice(orderItems.reduce((sum, p) => sum + parsePrice(p.price), 0));

  /** Address block on /checkout must show exactly what the user registered with. */
  async function expectAddressMatchesUser(block: AddressBlock, user: User): Promise<void> {
    await expect(block.fullName).toHaveText(`${user.title}. ${user.firstName} ${user.lastName}`);
    await expect(block.addressLines).toHaveText([user.company, user.address1, user.address2]);
    await expect(block.cityStateZip).toHaveText(new RegExp(`${user.city}\\s+${user.state}\\s+${user.zipcode}`));
    await expect(block.country).toHaveText(user.country);
    await expect(block.phone).toHaveText(user.mobileNumber);
  }

  test(
    'TC-11 logged-in user places an order successfully',
    { tag: '@smoke' },
    async ({ page, loginPage, productsPage, cartPage, checkoutPage, paymentPage, registeredUser }) => {
      await test.step('Login', async () => {
        await loginPage.open();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
      });

      await test.step('Add 2 products to cart', async () => {
        await loginPage.header.goToProducts();
        await productsPage.addToCart(blueTop.id);
        await productsPage.continueShopping();
        await productsPage.addToCart(menTshirt.id);
        await productsPage.viewCartFromModal();
        await expect(cartPage.rows).toHaveCount(orderItems.length);
      });

      await test.step('Proceed to checkout', async () => {
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout$/);
        await expect(checkoutPage.addressDetailsHeading).toBeVisible();
      });

      await test.step('Verify delivery and billing address match the registered user', async () => {
        await expectAddressMatchesUser(checkoutPage.deliveryAddress, registeredUser);
        await expectAddressMatchesUser(checkoutPage.billingAddress, registeredUser);
      });

      await test.step('Verify order review: items and total amount', async () => {
        await expect(checkoutPage.orderRows).toHaveCount(orderItems.length);
        for (const product of orderItems) {
          await expect(checkoutPage.orderRow(product.id)).toContainText(product.name);
          await expect(checkoutPage.orderRow(product.id)).toContainText(product.price);
        }
        await expect(checkoutPage.totalAmount).toHaveText(expectedTotal);
      });

      await test.step('Place order with a comment', async () => {
        await checkoutPage.placeOrder('Automation test order - please ignore.');
        await expect(page).toHaveURL(/\/payment$/);
      });

      await test.step('Pay and verify "Your order has been placed successfully!"', async () => {
        // The message only lives between submit and redirect, so it is captured
        // at submit time (see PaymentPage.payAndCaptureFlashMessage).
        const flash = await paymentPage.payAndCaptureFlashMessage(payment.validCard);
        expect(flash.visible, 'flash message is displayed on submit').toBe(true);
        expect(flash.text).toBe('Your order has been placed successfully!');
      });

      await test.step('Verify order confirmation page', async () => {
        await expect(page).toHaveURL(/\/payment_done\/\d+$/);
        await expect(paymentPage.orderPlacedHeading).toHaveText('Order Placed!');
        await expect(paymentPage.orderConfirmedMessage).toBeVisible();
        await expect(paymentPage.downloadInvoiceButton).toBeVisible();
      });

      await test.step('Cart is emptied after a successful order', async () => {
        await paymentPage.header.goToCart();
        await expect(cartPage.emptyCartMessage).toBeVisible();
        await expect(cartPage.rows).toHaveCount(0);
      });
    },
  );

  test(
    'TC-12 guest user is asked to register / login before checkout',
    { tag: '@negative' },
    async ({ page, productsPage, cartPage }) => {
      await productsPage.open();
      await productsPage.addToCart(blueTop.id);
      await productsPage.viewCartFromModal();

      await cartPage.proceedToCheckout();

      await expect(cartPage.checkoutLoginModal).toBeVisible();
      await expect(cartPage.checkoutLoginModal).toContainText('Register / Login account to proceed on checkout.');
      await expect(page).toHaveURL(/\/view_cart$/);
    },
  );
});
