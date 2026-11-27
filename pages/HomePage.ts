import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  protected readonly path = '/';
  readonly slider: Locator;
  readonly featuresItemsHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.slider = page.locator('#slider');
    this.featuresItemsHeading = page.getByRole('heading', { name: 'Features Items' });
  }
}
