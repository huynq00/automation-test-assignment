import { expect, test } from '../../fixtures/test-fixtures';

/**
 * TASK 2 — Login User
 * Login with a freshly created account → verify success → verify username → Logout
 *
 * The account is created via API by the `registeredUser` fixture right before
 * the test (and deleted after it). This keeps the test independent: it does not
 * need TC-01 to run first, can run in parallel, and fails only for login bugs.
 */
test.describe('Login User', { tag: '@auth' }, () => {
  test(
    'TC-03 registered user can log in and log out',
    { tag: '@smoke' },
    async ({ page, homePage, loginPage, registeredUser }) => {
      await test.step('Open login page from home', async () => {
        await homePage.open();
        await homePage.header.goToSignupLogin();
        await expect(loginPage.loginHeading).toBeVisible();
      });

      await test.step('Login with valid credentials', async () => {
        await loginPage.login(registeredUser.email, registeredUser.password);
      });

      await test.step('Verify login success and username', async () => {
        // Path check only, so the test also works when BASE_URL points elsewhere
        await expect(page).toHaveURL((url) => url.pathname === '/');
        await expect(homePage.header.loggedInAs).toBeVisible();
        await expect(homePage.header.loggedInUsername).toHaveText(registeredUser.name);
        await expect(homePage.header.logoutLink).toBeVisible();
        await expect(homePage.header.deleteAccountLink).toBeVisible();
        await expect(homePage.header.signupLoginLink).toBeHidden();
      });

      await test.step('Logout', async () => {
        await homePage.header.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(homePage.header.loggedInAs).toBeHidden();
        await expect(homePage.header.signupLoginLink).toBeVisible();
      });

      await test.step('Session is really gone after logout', async () => {
        // Going "back" to a members-only state must not restore the session.
        await homePage.open();
        await expect(homePage.header.loggedInAs).toBeHidden();
      });
    },
  );

  test(
    'TC-21 account registered through the UI can log out and log back in',
    { tag: '@journey' },
    async ({ page, loginPage, signupPage, accountStatusPage, newUser }) => {
      // Task 2 says "login with the account just created". TC-03 uses an
      // API-created account to stay independent; this journey covers the
      // literal reading: the account comes from the UI registration itself.
      await test.step('Register a new account through the UI', async () => {
        await loginPage.open();
        await loginPage.startSignup(newUser.name, newUser.email);
        await signupPage.fillAccountInformation(newUser);
        await signupPage.fillAddressInformation(newUser);
        await signupPage.createAccount();
        await expect(accountStatusPage.accountCreatedHeading).toHaveText('Account Created!');
        await accountStatusPage.continue();
        await expect(loginPage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Logout', async () => {
        await loginPage.header.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.header.loggedInAs).toBeHidden();
      });

      await test.step('Login again with the same credentials', async () => {
        await loginPage.login(newUser.email, newUser.password);
        await expect(page).toHaveURL((url) => url.pathname === '/');
        await expect(loginPage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Logout', async () => {
        await loginPage.header.logout();
        await expect(loginPage.header.loggedInAs).toBeHidden();
      });
    },
  );

  /**
   * Equivalence classes of a VALID email that is typed differently from how it
   * was registered. The mailbox is the same, so login should succeed.
   */
  test('TC-30 email with surrounding spaces is trimmed and login succeeds', async ({
    page,
    loginPage,
    registeredUser,
  }) => {
    await loginPage.open();
    await loginPage.login(`  ${registeredUser.email}  `, registeredUser.password);

    await expect(page).toHaveURL((url) => url.pathname === '/');
    await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
  });

  test(
    'TC-31 email in upper case is accepted for login',
    {
      annotation: {
        type: 'known-bug',
        description:
          'BUG-AE-03: emails are compared case-sensitively. Login with QA@EXAMPLE.COM fails for an account ' +
          'registered as qa@example.com, while the same mailbox can be registered twice in different cases.',
      },
    },
    async ({ page, loginPage, registeredUser }) => {
      await loginPage.open();
      await loginPage.login(registeredUser.email.toUpperCase(), registeredUser.password);
      // Precondition before test.fail(): the site answered the login request with a real page.
      await expect(loginPage.header.root).toBeVisible();

      test.fail();
      await expect(page).toHaveURL((url) => url.pathname === '/', { timeout: 3_000 });
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name, { timeout: 3_000 });
    },
  );
});
