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
  test('TC-03 registered user can log in and log out', { tag: '@smoke' }, async ({
    page,
    homePage,
    loginPage,
    registeredUser,
  }) => {
    await test.step('Open login page from home', async () => {
      await homePage.open();
      await homePage.header.goToSignupLogin();
      await expect(loginPage.loginHeading).toBeVisible();
    });

    await test.step('Login with valid credentials', async () => {
      await loginPage.login(registeredUser.email, registeredUser.password);
    });

    await test.step('Verify login success and username', async () => {
      await expect(page).toHaveURL(/automationexercise\.com\/?$/);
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
  });
});
