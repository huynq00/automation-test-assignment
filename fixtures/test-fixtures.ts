import { test as base, expect } from '@playwright/test';
import { AccountStatusPage } from '../pages/AccountStatusPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { PaymentPage } from '../pages/PaymentPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { ProductsPage } from '../pages/ProductsPage';
import { SignupPage } from '../pages/SignupPage';
import type { User } from '../test-data/types';
import { blockAds } from '../utils/ad-blocker';
import { AutomationExerciseApi } from '../utils/api-client';
import { buildUser } from '../utils/data-factory';

interface Pages {
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  accountStatusPage: AccountStatusPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
}

interface TestData {
  api: AutomationExerciseApi;
  /** A user that does NOT exist yet — for the registration test. Deleted after the test if it got created. */
  newUser: User;
  /** A user already created via API before the test starts. Deleted after the test. */
  registeredUser: User;
}

/**
 * Custom `test` object. Specs import { test, expect } from here instead of
 * '@playwright/test', and receive ready-made page objects + test data as
 * function arguments — no `new LoginPage(page)` boilerplate in every test.
 */
export const test = base.extend<Pages & TestData>({
  // Override the built-in context fixture: every test gets an ad-free browser.
  context: async ({ context }, use) => {
    await blockAds(context);
    await use(context);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  accountStatusPage: async ({ page }, use) => use(new AccountStatusPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),

  api: async ({ request }, use) => use(new AutomationExerciseApi(request)),

  newUser: async ({ api }, use) => {
    const user = buildUser();
    await use(user);
    // Teardown: keep the shared demo DB clean even if the test failed midway.
    await cleanup(api, user);
  },

  registeredUser: async ({ api }, use) => {
    const user = buildUser();
    await api.createAccount(user);
    await use(user);
    await cleanup(api, user);
  },
});

/** Best-effort teardown: a cleanup problem becomes a report annotation, not a failure. */
async function cleanup(api: AutomationExerciseApi, user: User): Promise<void> {
  const warning = await api.cleanupAccount(user.email, user.password);
  if (warning) test.info().annotations.push({ type: 'cleanup-warning', description: warning });
}

export { expect };
