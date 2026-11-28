import { expect, test } from '../../fixtures/test-fixtures';

/**
 * Access control: pages that only make sense for a logged-in user (or after a
 * real order / deletion) must not be served to an anonymous visitor.
 * Expected: the guest is sent to /login.
 *
 * Today every one of them is served (BUG-AE-04). A guest can see a checkout
 * page, a payment form, an "ORDER PLACED!" confirmation for an order that does
 * not exist, and an "ACCOUNT DELETED!" page without having an account.
 */
test.describe('Access control', { tag: ['@security', '@negative'] }, () => {
  const protectedPages = ['/checkout', '/payment', '/payment_done/500', '/delete_account'];

  for (const path of protectedPages) {
    test(
      `TC-27 guest opening ${path} is redirected to login`,
      {
        annotation: {
          type: 'known-bug',
          description: 'BUG-AE-04: pages of the checkout and account flow have no server-side login check.',
        },
      },
      async ({ page, homePage }) => {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        // Precondition, checked BEFORE test.fail(): the site served a real page
        // (not a 503 / "queue full" error page) and the visitor is anonymous.
        // An environment problem here still fails the test visibly.
        await expect(homePage.header.root).toBeVisible();
        await expect(homePage.header.loggedInAs).toBeHidden();

        test.fail();
        await expect(page, 'a guest must be sent to the login page').toHaveURL(/\/login$/, { timeout: 3_000 });
      },
    );
  }
});
