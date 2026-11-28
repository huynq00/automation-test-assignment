import { expect, test } from '../../fixtures/test-fixtures';

test.describe('Delete account', { tag: '@auth' }, () => {
  test('TC-22 logged-in user can delete the account and can no longer log in', async ({
    page,
    loginPage,
    accountStatusPage,
    api,
    registeredUser,
  }) => {
    await test.step('Login', async () => {
      await loginPage.open();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
    });

    await test.step('Delete account from the header', async () => {
      await loginPage.header.deleteAccount();
      await expect(page).toHaveURL(/\/delete_account$/);
      await expect(accountStatusPage.accountDeletedHeading).toHaveText('Account Deleted!');
      await accountStatusPage.continue();
      await expect(loginPage.header.loggedInAs).toBeHidden();
      await expect(loginPage.header.signupLoginLink).toBeVisible();
    });

    await test.step('Deleted credentials are rejected in the UI', async () => {
      await loginPage.open();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(loginPage.loginErrorMessage).toBeVisible();
    });

    await test.step('Backend confirms the account is gone', async () => {
      expect(await api.verifyLogin(registeredUser.email, registeredUser.password)).toMatchObject({
        responseCode: 404,
      });
    });
  });
});
