import { expect, test } from '../../fixtures/test-fixtures';
import { fieldValidity } from '../../utils/form-validation';

/**
 * TASK 1 — Register User
 * Home → Signup/Login → register a new account → verify account created → Logout
 */
test.describe('Register User', { tag: '@auth' }, () => {
  test(
    'TC-01 new user can register, is logged in, then logs out',
    { tag: '@smoke' },
    async ({ page, homePage, loginPage, signupPage, accountStatusPage, api, newUser }) => {
      await test.step('Open home page', async () => {
        await homePage.open();
        await expect(page).toHaveTitle('Automation Exercise');
        await expect(homePage.slider).toBeVisible();
      });

      await test.step('Go to Signup / Login', async () => {
        await homePage.header.goToSignupLogin();
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.signupHeading).toBeVisible();
      });

      await test.step('Submit name + email in "New User Signup!"', async () => {
        await loginPage.startSignup(newUser.name, newUser.email);
        await expect(page).toHaveURL(/\/signup$/);
        await expect(signupPage.accountInfoHeading).toBeVisible();
        // Data entered in step 1 must be carried over to step 2
        await expect(signupPage.nameInput).toHaveValue(newUser.name);
        await expect(signupPage.emailInput).toHaveValue(newUser.email);
        await expect(signupPage.emailInput).toBeDisabled();
      });

      await test.step('Fill account + address information and create account', async () => {
        await signupPage.fillAccountInformation(newUser);
        await signupPage.fillAddressInformation(newUser);
        await signupPage.createAccount();
      });

      await test.step('Verify account created', async () => {
        await expect(page).toHaveURL(/\/account_created$/);
        await expect(accountStatusPage.accountCreatedHeading).toHaveText('Account Created!');
        await accountStatusPage.continue();
        await expect(homePage.header.loggedInAs).toBeVisible();
        await expect(homePage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Verify account really exists in the backend', async () => {
        // UI says "created" — double-check through the API so we are not fooled by a UI-only message.
        expect(await api.verifyLogin(newUser.email, newUser.password)).toEqual({
          responseCode: 200,
          message: 'User exists!',
        });
      });

      await test.step('Logout', async () => {
        await homePage.header.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(homePage.header.signupLoginLink).toBeVisible();
        await expect(homePage.header.loggedInAs).toBeHidden();
      });
    },
  );

  test(
    'TC-02 signup with an already registered email shows an error',
    { tag: '@negative' },
    async ({ page, loginPage, registeredUser }) => {
      await loginPage.open();
      await loginPage.startSignup('Another Name', registeredUser.email);

      await expect(loginPage.signupErrorMessage).toBeVisible();
      await expect(page).toHaveURL(/\/signup$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  /**
   * Equivalence partitioning of the "New User Signup!" form (step 1).
   * Both fields are validated by the browser (`required`, `type="email"`),
   * so the form must not be submitted and the field must report why.
   */
  const invalidSignupInputs = [
    {
      title: 'empty name',
      name: '',
      email: 'valid.user@example.com',
      field: 'signupNameInput',
      reason: 'valueMissing',
    },
    { title: 'empty email', name: 'QA User', email: '', field: 'signupEmailInput', reason: 'valueMissing' },
    {
      title: 'email without at-sign', // no "@" in titles: Playwright reads @word as a tag
      name: 'QA User',
      email: 'qa.example.com',
      field: 'signupEmailInput',
      reason: 'typeMismatch',
    },
    {
      title: 'email without local part',
      name: 'QA User',
      email: '@example.com',
      field: 'signupEmailInput',
      reason: 'typeMismatch',
    },
  ] as const;

  for (const input of invalidSignupInputs) {
    test(`TC-20 signup is blocked for ${input.title}`, { tag: '@negative' }, async ({ page, loginPage }) => {
      await loginPage.open();
      await loginPage.startSignup(input.name, input.email);

      const validity = await fieldValidity(loginPage[input.field]);
      expect(validity.valid, `${input.field} should be invalid`).toBe(false);
      expect(validity[input.reason], `${input.field} should fail with ${input.reason}`).toBe(true);

      // Not submitted: still on the login/signup page, no account-information form.
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.signupHeading).toBeVisible();
    });
  }

  test(
    'TC-32 signup with an existing email in different letter case is rejected as a duplicate',
    {
      tag: '@negative',
      annotation: {
        type: 'known-bug',
        description: 'BUG-AE-03: the duplicate-email check is case-sensitive, so one mailbox can own two accounts.',
      },
    },
    async ({ loginPage, registeredUser }) => {
      await loginPage.open();
      await loginPage.startSignup('Same Mailbox', registeredUser.email.toUpperCase());
      // Precondition before test.fail(): the signup request got a real page back.
      await expect(loginPage.header.root).toBeVisible();

      test.fail();
      // Expected: the same "already exist" error as TC-02 (step 2 is never reached,
      // so no second account is created by this test).
      await expect(loginPage.signupErrorMessage).toBeVisible({ timeout: 3_000 });
    },
  );
});
