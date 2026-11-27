import { expect, type APIRequestContext } from '@playwright/test';
import type { User } from '../test-data/types';

interface ApiResponseBody {
  responseCode: number;
  message: string;
}

/**
 * Thin wrapper around the public automationexercise.com API
 * (https://automationexercise.com/api_list).
 *
 * Used for test-data SETUP and TEARDOWN only — creating a user through the API
 * takes ~0.5s versus ~10s through the UI, and keeps tests independent of the
 * registration screen (which is covered by its own UI test).
 *
 * NOTE: the API always answers HTTP 200; the real status lives in the JSON
 * body as `responseCode`. We therefore assert on the body, not the HTTP code.
 */
export class AutomationExerciseApi {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: User): Promise<void> {
    const body = await this.post('/api/createAccount', {
      name: user.name,
      email: user.email,
      password: user.password,
      title: user.title,
      birth_date: user.birthDay,
      birth_month: user.birthMonth,
      birth_year: user.birthYear,
      firstname: user.firstName,
      lastname: user.lastName,
      company: user.company,
      address1: user.address1,
      address2: user.address2,
      country: user.country,
      zipcode: user.zipcode,
      state: user.state,
      city: user.city,
      mobile_number: user.mobileNumber,
    });
    expect(body, `createAccount failed for ${user.email}`).toEqual({
      responseCode: 201,
      message: 'User created!',
    });
  }

  /** Best-effort cleanup — never fails the test if the account is already gone. */
  async deleteAccount(email: string, password: string): Promise<ApiResponseBody> {
    const res = await this.request.delete('/api/deleteAccount', { form: { email, password } });
    return (await res.json()) as ApiResponseBody;
  }

  async verifyLogin(email: string, password: string): Promise<ApiResponseBody> {
    return this.post('/api/verifyLogin', { email, password });
  }

  private async post(path: string, form: Record<string, string>): Promise<ApiResponseBody> {
    const res = await this.request.post(path, { form });
    expect(res.ok(), `${path} returned HTTP ${res.status()}`).toBeTruthy();
    return (await res.json()) as ApiResponseBody;
  }
}
