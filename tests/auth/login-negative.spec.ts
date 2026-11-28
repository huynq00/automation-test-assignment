import { expect, test } from '../../fixtures/test-fixtures';
import type { User } from '../../test-data/types';
import { buildUser } from '../../utils/data-factory';

/**
 * TASK 5 — Negative Test Case
 * Login with a wrong password → verify the error message is displayed.
 * Extra data-driven cases cover other invalid credential combinations.
 */
test.describe('Login User - negative', { tag: ['@auth', '@negative'] }, () => {
  test(
    'TC-04 login with wrong password shows an error',
    { tag: '@smoke' },
    async ({ page, loginPage, registeredUser }) => {
      await loginPage.open();
      await loginPage.login(registeredUser.email, `${registeredUser.password}-wrong`);

      await expect(loginPage.loginErrorMessage).toBeVisible();
      await expect(loginPage.loginErrorMessage).toHaveCSS('color', 'rgb(255, 0, 0)');
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  // Data-driven: each row derives credentials from the freshly created user.
  const invalidCases: { title: string; credentials: (u: User) => { email: string; password: string } }[] = [
    {
      title: 'TC-05 unregistered email',
      credentials: () => ({ email: buildUser().email, password: 'Whatever123!' }),
    },
    {
      title: 'TC-06 correct password but wrong letter case',
      credentials: (u) => ({ email: u.email, password: u.password.toUpperCase() }),
    },
  ];

  for (const tc of invalidCases) {
    test(`${tc.title} shows an error`, async ({ page, loginPage, registeredUser }) => {
      await loginPage.open();
      const { email, password } = tc.credentials(registeredUser);
      await loginPage.login(email, password);

      await expect(loginPage.loginErrorMessage).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    });
  }

  test('TC-07 empty fields are blocked by HTML5 validation', async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.loginButton.click();

    // Browser-native validation: the form is not submitted at all.
    await expect(page).toHaveURL(/\/login$/);
    expect(await loginPage.loginEmailInput.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await expect(loginPage.loginErrorMessage).toBeHidden();
  });

  test(
    'TC-16 wrong password is not echoed back into the page HTML',
    {
      tag: '@security',
      annotation: {
        type: 'known-bug',
        description:
          'BUG-AE-01: after a failed login the server re-renders the submitted password in ' +
          'value="..." of the password input (visible in page source / cached HTML). ' +
          'Marked test.fail() so the suite stays green; it will turn red once the bug is fixed, ' +
          'reminding us to remove the marker.',
      },
    },
    async ({ loginPage, registeredUser }) => {
      const wrongPassword = `${registeredUser.password}-wrong`;

      await loginPage.open();
      await loginPage.login(registeredUser.email, wrongPassword);
      // Precondition, checked BEFORE test.fail(): the login was really rejected.
      // If the site is down, this fails visibly instead of counting as the known bug.
      await expect(loginPage.loginErrorMessage).toBeVisible();

      test.fail();
      expect(await loginPage.page.content()).not.toContain(wrongPassword);
    },
  );
});
