import type { Locator, Page } from '@playwright/test';
import type { PaymentCard } from '../test-data/types';

/** State of the success flash message, captured at the moment the form is submitted. */
export interface FlashMessageSnapshot {
  visible: boolean;
  text: string;
}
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
    await this.waitForPageReady();
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
  }

  /**
   * Pays like payWith(), and also returns the state of the flash message
   * "Your order has been placed successfully!" AT THE MOMENT OF SUBMIT.
   *
   * Why this is needed: the site's inline jQuery submit handler un-hides
   * `#success_message`, and the browser navigates to /payment_done right after,
   * so the message exists for only a few milliseconds. A normal `expect` cannot
   * see it, because Playwright pauses DOM queries while a navigation is pending.
   * (An earlier version held the POST request with page.route — that blocked
   * the very navigation Playwright was waiting for, and was flaky.)
   *
   * How: we add our own `submit` listener on `document`. The submit event
   * reaches `document` (bubbling) only AFTER the form's own jQuery handler has
   * run, so the listener reads exactly what the user would see, and reports it
   * back through `exposeBinding`. The order is placed normally.
   */
  async payAndCaptureFlashMessage(card: PaymentCard): Promise<FlashMessageSnapshot> {
    await this.fillCard(card);

    let report!: (snapshot: FlashMessageSnapshot) => void;
    const captured = new Promise<FlashMessageSnapshot>((resolve) => (report = resolve));
    await this.page.exposeBinding('__reportFlashMessage', (_source, snapshot: FlashMessageSnapshot) =>
      report(snapshot),
    );
    await this.page.evaluate(() => {
      document.addEventListener('submit', () => {
        const el = document.querySelector<HTMLElement>('#success_message');
        (window as unknown as { __reportFlashMessage: (s: unknown) => void }).__reportFlashMessage({
          visible: !!el && getComputedStyle(el).display !== 'none',
          text: el?.innerText.trim() ?? '',
        });
      });
    });

    await this.payButton.click();
    return withTimeout(captured, 10_000, 'submit listener never reported the flash message');
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);
}
