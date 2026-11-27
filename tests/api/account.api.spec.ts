import { expect, test } from '../../fixtures/test-fixtures';

/**
 * API-level checks for the same login rules exercised in the UI tests.
 * Fast (no browser) and pinpoint backend vs. frontend when a UI test fails.
 */
test.describe('Account API', { tag: '@api' }, () => {
  test('TC-13 verifyLogin accepts valid credentials', async ({ api, registeredUser }) => {
    expect(await api.verifyLogin(registeredUser.email, registeredUser.password)).toEqual({
      responseCode: 200,
      message: 'User exists!',
    });
  });

  test('TC-14 verifyLogin rejects a wrong password', { tag: '@negative' }, async ({ api, registeredUser }) => {
    expect(await api.verifyLogin(registeredUser.email, 'definitely-wrong')).toEqual({
      responseCode: 404,
      message: 'User not found!',
    });
  });

  test('TC-15 deleted account can no longer log in', { tag: '@negative' }, async ({ api, registeredUser }) => {
    const deleted = await api.deleteAccount(registeredUser.email, registeredUser.password);
    expect(deleted).toEqual({ responseCode: 200, message: 'Account deleted!' });

    expect(await api.verifyLogin(registeredUser.email, registeredUser.password)).toMatchObject({
      responseCode: 404,
    });
  });
});
