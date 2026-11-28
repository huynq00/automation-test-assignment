import { expect, test } from '../../fixtures/test-fixtures';

/**
 * Session cookie hardening, checked right after a real login.
 *   - HttpOnly: JavaScript (and therefore an XSS payload) cannot read the session id.
 *   - Secure:   the cookie is never sent over plain HTTP, so it cannot be sniffed.
 */
test.describe('Session cookie', { tag: '@security' }, () => {
  test.beforeEach(async ({ loginPage, registeredUser }) => {
    await loginPage.open();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
  });

  test('TC-28 session cookie is HttpOnly', async ({ context }) => {
    const session = (await context.cookies()).find((cookie) => cookie.name === 'sessionid');
    expect(session, 'login must create a sessionid cookie').toBeDefined();
    expect(session?.httpOnly).toBe(true);
  });

  test(
    'TC-29 session cookie is Secure on an HTTPS site',
    {
      annotation: {
        type: 'known-bug',
        description:
          'BUG-AE-06: the sessionid cookie is set without the Secure flag although the site is served over HTTPS.',
      },
    },
    async ({ context }) => {
      const session = (await context.cookies()).find((cookie) => cookie.name === 'sessionid');
      // Precondition before test.fail(): the cookie exists, so a login problem is not hidden.
      expect(session, 'login must create a sessionid cookie').toBeDefined();

      test.fail();
      expect(session?.secure).toBe(true);
    },
  );
});
