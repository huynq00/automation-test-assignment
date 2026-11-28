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

  /**
   * Negative API contract, as documented on https://automationexercise.com/api_list
   * (API 8 and API 9). Equivalence classes of a bad request: missing parameters,
   * unsupported HTTP method, duplicate resource.
   */
  const missingParameterCases: { title: string; form: Record<string, string> }[] = [
    { title: 'without email', form: { password: 'any-password' } },
    { title: 'without any parameter', form: {} },
  ];

  for (const { title, form } of missingParameterCases) {
    test(`TC-24 verifyLogin ${title} returns 400`, { tag: '@negative' }, async ({ api }) => {
      expect(await api.call('POST', '/api/verifyLogin', form)).toEqual({
        responseCode: 400,
        message: 'Bad request, email or password parameter is missing in POST request.',
      });
    });
  }

  for (const method of ['GET', 'DELETE'] as const) {
    test(`TC-25 verifyLogin with unsupported method ${method} returns 405`, { tag: '@negative' }, async ({ api }) => {
      expect(await api.call(method, '/api/verifyLogin')).toEqual({
        responseCode: 405,
        message: 'This request method is not supported.',
      });
    });
  }

  test(
    'TC-26 createAccount with an existing email returns 400',
    { tag: '@negative' },
    async ({ api, registeredUser }) => {
      expect(await api.createAccountRequest(registeredUser)).toEqual({
        responseCode: 400,
        message: 'Email already exists!',
      });
    },
  );
});
