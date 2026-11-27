import type { Locator, Page } from '@playwright/test';
import type { PaymentCard } from '../test-data/types';
import { BasePage } from './BasePage';

/** /payment — card form, then /payment_done/{amount} with the confirmation. */
export class PaymentPage extends BasePage {
  protected readonly path = '/payment';

  readonly paymentHeading: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  /** Flash message shown for a split second between submit and redirect. */
  readonly orderSuccessFlashMessage: Locator;

  // Confirmation (after redirect to /payment_done/...)
  readonly orderPlacedHeading: Locator;
  readonly orderConfirmedMessage: Locator;
  readonly downloadInvoiceButton: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.paymentHeading = page.getByRole('heading', { name: 'Payment' });
    this.nameOnCardInput = page.getByTestId('name-on-card');
    this.cardNumberInput = page.getByTestId('card-number');
    this.cvcInput = page.getByTestId('cvc');
    this.expiryMonthInput = page.getByTestId('expiry-month');
    this.expiryYearInput = page.getByTestId('expiry-year');
    this.payButton = page.getByTestId('pay-button');
    this.orderSuccessFlashMessage = page.locator('#success_message');

    this.orderPlacedHeading = page.getByTestId('order-placed');
    this.orderConfirmedMessage = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceButton = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  async payWith(card: PaymentCard): Promise<void> {
    await this.fillCard(card);
    await this.payButton.click();
  }

  async fillCard(card: PaymentCard): Promise<void> {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
  }

  /**
   * Same as payWith(), but HOLDS the payment POST request until the caller
   * calls the returned `release()`.
   *
   * Why: the site un-hides "Your order has been placed successfully!" in the
   * form's submit handler and the browser navigates away immediately after,
   * so the message lives for only a few milliseconds. Holding the request at
   * the network layer freezes the page in that state, letting us assert the
   * message deterministically instead of racing the redirect.
   */
  async payWithHeldSubmission(card: PaymentCard): Promise<() => Promise<void>> {
    let releaseRequest!: () => void;
    const gate = new Promise<void>((resolve) => (releaseRequest = resolve));

    await this.page.route('**/payment', async (route) => {
      if (route.request().method() === 'POST') await gate;
      await route.continue();
    });
    await this.fillCard(card);
    // Not awaited on purpose: click() waits for the navigation it triggers,
    // and that navigation is exactly what we are holding back.
    const clickDone = this.payButton.click();

    return async () => {
      releaseRequest();
      await clickDone;
      await this.page.waitForURL(/\/payment_done\//);
      await this.page.unroute('**/payment');
    };
  }
}
