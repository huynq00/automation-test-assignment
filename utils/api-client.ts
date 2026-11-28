import { expect, type APIRequestContext } from '@playwright/test';
import type { User } from '../test-data/types';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiResponseBody {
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
    const body = await this.createAccountRequest(user);
    expect(body, `createAccount failed for ${user.email}`).toEqual({
      responseCode: 201,
      message: 'User created!',
    });
  }

  /** Raw createAccount call: returns the body without asserting (for negative tests). */
  async createAccountRequest(user: User): Promise<ApiResponseBody> {
    return this.send('POST', '/api/createAccount', {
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
  }

  async deleteAccount(email: string, password: string): Promise<ApiResponseBody> {
    return this.send('DELETE', '/api/deleteAccount', { email, password });
  }

  /**
   * Teardown helper: best-effort delete that NEVER throws.
   * A cleanup problem (site down, account already deleted by the test) must not
   * turn a test that already verified its behaviour into a red result.
   * Returns a warning instead, which the fixture attaches to the report.
   */
  async cleanupAccount(email: string, password: string): Promise<string | undefined> {
    try {
      const body = await this.deleteAccount(email, password);
      // 200 = deleted, 404 = already gone (e.g. TC-15 deletes it itself)
      if (body.responseCode !== 200 && body.responseCode !== 404) {
        return `Cleanup of ${email} returned ${JSON.stringify(body)}`;
      }
      return undefined;
    } catch (error) {
      return `Cleanup of ${email} failed: ${(error as Error).message.split('\n')[0]}`;
    }
  }

  async verifyLogin(email: string, password: string): Promise<ApiResponseBody> {
    return this.send('POST', '/api/verifyLogin', { email, password });
  }

  /**
   * Low-level call for negative API tests: any method, any (or no) parameters.
   * Same retry policy as the typed helpers above.
   */
  async call(method: HttpMethod, path: string, form?: Record<string, string>): Promise<ApiResponseBody> {
    return this.send(method, path, form);
  }

  /**
   * Sends a form request and parses the JSON body.
   *
   * The public demo site intermittently answers 5xx (mostly 503) with an HTML
   * error page — observed locally on 2026-11-27. Those are infrastructure
   * failures, not product behaviour, so they are retried with a short back-off.
   * Anything else is returned or thrown immediately:
   *  - 2xx JSON (incl. business errors like responseCode 404) -> caller asserts it
   *  - 4xx (e.g. 403 from Cloudflare bot protection) -> no point retrying
   */
  private async send(
    method: HttpMethod,
    path: string,
    form?: Record<string, string>,
    attempts = 3,
  ): Promise<ApiResponseBody> {
    let lastProblem = '';
    for (let attempt = 1; attempt <= attempts; attempt++) {
      const res = await this.request.fetch(path, { method, form });
      const status = res.status();
      const text = await res.text();

      if (res.ok()) {
        try {
          return JSON.parse(text) as ApiResponseBody;
        } catch {
          lastProblem = `HTTP ${status} with non-JSON body: ${text.slice(0, 80)}`;
        }
      } else if (status >= 500) {
        lastProblem = `HTTP ${status}`;
      } else {
        throw new Error(`${method} ${path} returned HTTP ${status}`);
      }

      if (attempt < attempts) await new Promise((r) => setTimeout(r, 1_000 * attempt));
    }
    throw new Error(`${method} ${path} failed after ${attempts} attempts (${lastProblem})`);
  }
}
