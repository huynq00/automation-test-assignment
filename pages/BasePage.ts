import type { Page } from '@playwright/test';
import { Header } from './components/Header';

/**
 * Common parent of every page object.
 * - `path` is relative to `baseURL` from playwright.config.ts
 * - `header` gives every page access to the shared navigation bar
 *
 * Page objects only describe HOW to interact with a page (locators + actions).
 * WHAT is expected (assertions) lives in the spec files, so a reader of a test
 * sees the verification steps without opening another file.
 */
export abstract class BasePage {
  readonly header: Header;
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
  }

  async open(): Promise<void> {
    // 'domcontentloaded' rather than the default 'load': the HTML is parsed and
    // every page script has run, but we do not wait for all product images,
    // which on this demo server can take tens of seconds.
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Several buttons on this site (Add to cart, Proceed To Checkout) only work
   * after jQuery has bound their click handlers. When we arrive on a page via a
   * link click, Playwright may act before the page's scripts finished loading:
   * the click "succeeds" but nothing happens.
   * The site's scripts are plain synchronous <script> tags at the end of
   * <body>, so they have all run by DOMContentLoaded: waiting for it removes
   * the race without also waiting for slow images (the `load` event).
   */
  protected async waitForPageReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }
}
