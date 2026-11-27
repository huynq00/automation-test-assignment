import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * /account_created and /delete_account share the same layout:
 * a big heading + a "Continue" button. One page object covers both.
 */
export class AccountStatusPage extends BasePage {
  protected readonly path = '/account_created';

  readonly accountCreatedHeading: Locator;
  readonly accountDeletedHeading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.accountCreatedHeading = page.getByTestId('account-created');
    this.accountDeletedHeading = page.getByTestId('account-deleted');
    this.continueButton = page.getByTestId('continue-button');
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
