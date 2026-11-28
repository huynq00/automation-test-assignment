import { expect, test } from '../../fixtures/test-fixtures';
import { buildUser } from '../../utils/data-factory';

/**
 * Stored-XSS check: the user's name is stored at signup and rendered in the
 * header ("Logged in as <name>") on every page. Markup in the name must be
 * shown as plain text, never parsed and executed.
 */
test.describe('Security', { tag: '@security' }, () => {
  const payload = '<img src=x onerror="window.__xssExecuted=true">QA';

  test.use({
    registeredUser: async ({ api }, use) => {
      const user = buildUser({ name: payload });
      await api.createAccount(user);
      await use(user);
      await api.cleanupAccount(user.email, user.password);
    },
  });

  test('TC-23 HTML in the user name is escaped, not executed', async ({ page, loginPage, registeredUser }) => {
    await loginPage.open();
    await loginPage.login(registeredUser.email, registeredUser.password);

    // Rendered literally as text ...
    await expect(loginPage.header.loggedInUsername).toHaveText(payload);
    // ... with no injected element and no script execution.
    await expect(loginPage.header.loggedInUsername.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __xssExecuted?: boolean }).__xssExecuted)).toBeUndefined();
  });
});
