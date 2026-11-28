# Automation Test Assignment: automationexercise.com

End-to-end tests for [automationexercise.com](https://automationexercise.com), written in **Playwright + TypeScript** with the **Page Object Model**.

| | |
|---|---|
| **Tests** | 46 on Chromium (38 UI + 8 API), covering all 5 required tasks plus negative, validation, boundary, decision-table, journey and security cases. 138 with `ALL_BROWSERS=1` (Chromium, Firefox, WebKit) |
| **Last local run** | 46 / 46 passed in ~116 s (3 workers, Chromium, 2026-11-28). See [Execution Report](#execution-report) |
| **Stability** | Full suite run 3× back to back (`--repeat-each=3`): 138 / 138 passed, 0 flaky (2026-11-28) |
| **Bugs found** | 6, each with a report in [`docs/bugs/`](docs/bugs/) and a test that reproduces it: [01](docs/bugs/BUG-AE-01-password-echoed-in-html.md) password echoed into HTML · [02](docs/bugs/BUG-AE-02-cart-accepts-zero-and-negative-quantity.md) cart accepts quantity 0 / -1 · [03](docs/bugs/BUG-AE-03-email-case-sensitive.md) emails are case-sensitive · [04](docs/bugs/BUG-AE-04-protected-pages-accessible-to-guests.md) checkout/account pages open to guests · [05](docs/bugs/BUG-AE-05-empty-order-can-be-placed.md) empty order can reach "Place Order" · [06](docs/bugs/BUG-AE-06-session-cookie-not-secure.md) session cookie not `Secure` |
| **Code quality** | TypeScript strict, ESLint (`typescript-eslint` + `eslint-plugin-playwright`), Prettier. All three run in CI |
| **CI** | ✅ Latest run: [46 / 46 passed](https://github.com/huynq00/automation-test-assignment/actions/runs/46202020253) in 54 s (type check, lint, format check, tests). Manual trigger only, because the site's Cloudflare bot protection **intermittently** blocks GitHub-hosted runners (HTTP 403, a "One moment, please..." challenge page, or "queue full"). Details and evidence in [§8](#8-ci-pipeline) |
| **Strategy** | [TEST_STRATEGY.md](TEST_STRATEGY.md) |

---

## 1. Tech stack

| Tool | Purpose |
|---|---|
| [Playwright Test](https://playwright.dev) 1.65 | Test runner, browser automation, API client, HTML report |
| TypeScript 6 (strict) | Type safety for page objects and test data |
| ESLint 10 + `typescript-eslint` + `eslint-plugin-playwright` | Catches missing `await`, focused/skipped tests, hard waits, non-web-first assertions |
| Prettier | One code style, checked in CI |
| GitHub Actions | CI pipeline (manual trigger, see §8) |

No extra runtime libraries are needed: test data is generated with Node's built-in `crypto.randomUUID()`.

## 2. Prerequisites

- **Node.js ≥ 18** (developed and run on Node 24; the CI config uses Node 22)
- npm
- Internet access (the tests run against the live public site)

## 3. Setup

```bash
git clone <this-repo-url>
cd automation-test-assignment
npm ci                                # install exact versions from package-lock.json
npx playwright install chromium       # download the browser once
npx playwright install firefox webkit # only needed for cross-browser runs
```

## 4. Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run the whole suite headless on Chromium |
| `npm run test:smoke` | Run only the `@smoke` tests (one per required task) |
| `npm run test:all-browsers` | Run on Chromium, Firefox and WebKit |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:ui` | Open Playwright UI mode (time-travel debugging) |
| `npm run report` | Open the latest HTML report |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm run format` / `format:check` | Prettier: fix / verify formatting |
| `npm run ci` | Type check + lint + format check + full suite (what CI runs) |

Filter by tag or file:

```bash
npx playwright test --grep @checkout          # tags: @smoke @auth @cart @checkout @negative @boundary @journey @api @security
npx playwright test tests/cart                # one folder
npx playwright test -g "TC-11"                # one test by title
BASE_URL=https://staging.example.com npm test # point at another environment
```

## 5. Project structure

```
automation-test-assignment/
├── .github/workflows/playwright.yml   # CI pipeline
├── docs/bugs/                         # Bug reports for defects found while automating
├── fixtures/
│   └── test-fixtures.ts               # Custom `test`: injects page objects, blocks ads, creates/cleans users
├── pages/                             # Page Object Model: locators + actions, NO assertions
│   ├── components/Header.ts           # Shared nav bar (login state, logout, cart link…)
│   ├── BasePage.ts
│   ├── HomePage.ts  LoginPage.ts  SignupPage.ts  AccountStatusPage.ts
│   ├── ProductsPage.ts  ProductDetailPage.ts  CartPage.ts
│   └── CheckoutPage.ts  PaymentPage.ts
├── reports/                           # Committed execution report (HTML + screenshots + JUnit)
├── test-data/                         # Static data (products, payment card) + TS types
├── tests/                             # Specs, grouped by feature
│   ├── api/account.api.spec.ts        # positive + negative API contract (400, 405, duplicate)
│   ├── auth/register.spec.ts          # TASK 1 + signup validation
│   ├── auth/login.spec.ts             # TASK 2 + register→logout→login journey
│   ├── auth/login-negative.spec.ts    # TASK 5
│   ├── auth/delete-account.spec.ts
│   ├── cart/add-to-cart.spec.ts       # TASK 3
│   ├── cart/cart-management.spec.ts   # remove products, empty cart
│   ├── cart/quantity-boundary.spec.ts # boundary value analysis on quantity
│   ├── checkout/checkout.spec.ts      # TASK 4
│   ├── checkout/checkout-preconditions.spec.ts # decision table: logged in × cart empty
│   ├── checkout/payment-validation.spec.ts     # required card fields (EP)
│   ├── security/access-control.spec.ts         # guest access to protected pages
│   ├── security/session-cookie.spec.ts         # HttpOnly / Secure flags
│   └── security/xss.spec.ts           # stored-XSS check on the user name
├── utils/
│   ├── ad-blocker.ts                  # Blocks Google ad domains (main flakiness source)
│   ├── api-client.ts                  # Site API wrapper (test data setup/teardown, retries on 5xx)
│   ├── data-factory.ts                # Unique user generator
│   ├── form-validation.ts             # Reads native HTML5 validity of an input
│   └── price.ts                       # "Rs. 500" <-> 500
├── eslint.config.mjs  .prettierrc.json
├── playwright.config.ts
├── TEST_STRATEGY.md
└── tsconfig.json
```

## 6. Design decisions

**Page Object Model, with assertions kept in the specs.** Page objects only say *how* to talk to a page. Every `expect` sits in the spec file, so a reviewer can read what each test checks without opening another file. An action is only considered done once the site has confirmed it: for example `addToCart()` returns after the "Added!" modal opens, because that modal is shown by the AJAX success callback.

**Custom fixtures instead of `beforeEach`.** Specs ask for what they need (`async ({ loginPage, registeredUser }) => …`). Playwright builds it, and also cleans it up even when the test fails.

**Independent tests with API-driven test data.**
- `registeredUser` creates a fresh account through `POST /api/createAccount` before the test and deletes it afterwards.
- `newUser` generates unique data for tests that register through the UI, and teardown deletes the account they created.

Each test can run alone, in any order and in parallel, and the shared demo database is not left full of test accounts. TASK 2 ("login with the account just created") is covered both ways: TC-03 logs in with an API-created account (isolates login), and TC-21 registers through the UI, logs out and logs back in with that same account (the literal journey).

**Locator strategy.** Locators are chosen in this order of preference:
1. `data-qa` attributes via `getByTestId` (configured with `testIdAttribute: 'data-qa'`)
2. ARIA roles with accessible names (`getByRole('link', { name: 'Logout' })`)
3. Short CSS scoped to a stable container (`#cart_info_table #product-1 .cart_price p`)

There is **no XPath** anywhere in the project.

**Assertions.**
- Web-first assertions only (`toHaveText`, `toHaveURL`, `toHaveCount`…), so they auto-retry and need no `waitForTimeout` (enforced by ESLint).
- Every task checks URL, visible text **and** data, for example cart price × quantity = total, and the checkout address matches the registration data.
- URL checks use the path only (`url.pathname === '/'`), so the suite works unchanged against another `BASE_URL`.
- Where the UI could lie, the API is used as a second source of truth: after a UI registration or deletion, `verifyLogin` confirms the backend state.
- Browser-native validation (no error text in the DOM) is asserted through the input's `ValidityState` (`valueMissing`, `typeMismatch`).

**Known bugs are tracked, not skipped.** Tests for open defects (TC-16, 19, 27, 29, 31, 32, 35) are marked `test.fail()` with a `known-bug` annotation. The suite stays green while the bug exists; if the bug is fixed, or the test stops reproducing it for another reason, Playwright reports "expected to fail, but passed" and the run turns red. `test.fail()` is called only **after** the test's preconditions are asserted (real page served, user logged in, error shown…), so an outage or an unrelated failure still turns the run red instead of being counted as the known bug.

**Flakiness handled at the source.** Each one is explained in a code comment:
- **Ads.** Google ads and "vignette" pop-ups are blocked at the network layer.
- **Late jQuery handlers.** Some buttons only work once the page's scripts have run, so page objects wait for `DOMContentLoaded` before using them. The site's scripts are synchronous tags at the end of `<body>`, so they have all run by then; waiting for the full `load` event would also wait for slow product images.
- **AJAX actions.** "Add to cart" is an AJAX call. Navigating away right after the click aborts it, so `addToCart()` waits for the confirmation modal.
- **Flash message.** The order message "Your order has been placed successfully!" shows for only a few milliseconds before the redirect. A normal `expect` cannot see it, because Playwright pauses DOM queries while a navigation is pending. The test adds its own `submit` listener on `document`: the event reaches `document` only after the site's jQuery handler has run, so the listener records exactly what the user sees and reports it back through `exposeBinding`. An earlier version held the payment request with `page.route`; it turned out to block the very navigation Playwright was waiting for and was flaky, so it was replaced.
- **Unstable demo server.** The site sometimes answers 503, "queue full" or Cloudflare 520. API calls used for test data retry on 5xx (never on 4xx), and account cleanup after a test never fails the test: a cleanup problem is attached to the report as a `cleanup-warning` annotation instead.

## 7. Reporting

Configured in `playwright.config.ts`:

| Reporter | Output | Used for |
|---|---|---|
| `list` | console | Live progress |
| `html` | `playwright-report/index.html` | Pass / fail / duration per test **and per step**, with screenshot, video and trace on failure |
| `junit` | `test-results/junit.xml` | CI tools (Jenkins, GitLab, Azure…) |
| `json` | `test-results/results.json` | CI job summary table |

On failure Playwright keeps a **screenshot**, a **video** and a **trace**. Open the trace with `npx playwright show-trace <trace.zip>` to step through DOM snapshots, network calls and console output.

## Execution Report

A report from a full local run is committed in [`reports/`](reports/):

- [`reports/html-report/index.html`](reports/html-report/index.html): the full interactive report. Open it in a browser, or run `npx playwright show-report reports/html-report`.
- [`reports/junit.xml`](reports/junit.xml)

![Summary](reports/report-summary.png)

![Checkout steps](reports/report-checkout-steps.png)

> **About the known-bug tests** (TC-16, 19, 27, 29, 31, 32, 35). They are marked `test.fail()` because they reproduce open defects BUG-AE-01 to 06 (see [`docs/bugs/`](docs/bugs/)). Playwright counts an *expected* failure as passed. Each one was checked to fail exactly on its bug assertion (for example `Expected: /login/, Received: /checkout`). Once the site fixes a bug, the test turns red to remind us to remove the marker.

## 8. CI pipeline

`.github/workflows/playwright.yml` is triggered **manually** (Actions → E2E Tests → Run workflow), with an optional `grep` filter such as `@smoke`.

> ⚠️ **Known limitation: CI results on GitHub-hosted runners depend on Cloudflare.** automationexercise.com is protected by Cloudflare, which sometimes treats GitHub's datacenter IPs as bots. When that happens, no test reaches the real site and every test fails, so the result says nothing about the test code. When the runner is let through, the suite passes.
>
> | Run | Setup steps | Tests | What the site returned |
> |---|---|---|---|
> | [45969726523](https://github.com/huynq00/automation-test-assignment/actions/runs/45969726523) (push) | ✅ | ❌ 16/16 | **HTTP 403** from `server: cloudflare`; blank pages in the failure screenshots |
> | [45982554686](https://github.com/huynq00/automation-test-assignment/actions/runs/45982554686) (manual) | ✅ | ❌ 16/16 | **Bot challenge page** titled *"One moment, please..."* (HTML instead of JSON from the API, no site content in the UI) |
> | [46092979085](https://github.com/huynq00/automation-test-assignment/actions/runs/46092979085) (manual, 28-test suite) | ✅ incl. lint + format | ✅ **28/28** | Normal site responses: the runner was not blocked |
> | [46157000722](https://github.com/huynq00/automation-test-assignment/actions/runs/46157000722) (manual, 46-test suite) | ✅ incl. lint + format | ❌ 46/46 | **Challenge page** *"One moment, please..."* and *"This website is under heavy load (queue full)"* pages; API calls got HTML instead of JSON. The same 46 tests pass locally (46/46, and 138/138 over 3 repeated runs) |
> | [46202020253](https://github.com/huynq00/automation-test-assignment/actions/runs/46202020253) (manual, 46-test suite) | ✅ incl. lint + format | ✅ **46/46** (54 s) | Normal site responses: the runner was not blocked |
>
> Because the block is unpredictable, the automatic `push` / `pull_request` / nightly triggers were removed: a red ❌ caused by the block would only report Cloudflare, not the tests. The workflow is kept so the pipeline design can be reviewed and reused. The tests deliberately do **not** try to bypass the bot protection.
>
> To make CI reliable, use a **self-hosted runner** (`runs-on: self-hosted`) on a machine whose IP the site accepts, or point `BASE_URL` at an environment that allows CI traffic. Once that is in place, re-enable `push`, `pull_request` and a nightly `schedule`.

Steps: `npm ci` → type check → lint → format check → install Chromium → run tests → write a pass/fail/flaky/duration table to the job summary → upload the HTML report (always) and the traces/videos (on failure) as artifacts.

## 9. Test case overview

| ID | Area | Title | Tags |
|---|---|---|---|
| TC-01 | Task 1 | New user registers, is logged in, then logs out | smoke |
| TC-02 | Task 1 | Signup with an existing email shows an error | negative |
| TC-03 | Task 2 | Registered user logs in (username shown) and logs out | smoke |
| TC-04 | Task 5 | Wrong password shows an error | smoke, negative |
| TC-05 | Task 5 | Unregistered email shows an error | negative |
| TC-06 | Task 5 | Password with the wrong letter case is rejected | negative |
| TC-07 | Task 5 | Empty login form is blocked by HTML5 validation | negative |
| TC-08 | Task 3 | 2 products → cart shows correct name, price, quantity, total | smoke |
| TC-09 | Task 3 | Quantity from the product detail page → cart quantity and total | |
| TC-10 | Task 3 | Adding the same product twice merges into one row (qty 2) | |
| TC-11 | Task 4 | Login → add products → verify address and order → pay → order placed | smoke |
| TC-12 | Task 4 | Guest checkout asks the user to register / log in | negative |
| TC-13–15 | API | verifyLogin valid / invalid / after delete | api |
| TC-16 | Task 5 | Wrong password is not echoed into the HTML (**BUG-AE-01**, `test.fail`) | security |
| TC-17 | Cart | Remove products one by one → empty-cart message, persisted after reload | |
| TC-18 | Cart | Valid quantity boundaries 1 and 2 → correct total (×2) | boundary |
| TC-19 | Cart | Invalid quantity 0 and -1 are rejected (**BUG-AE-02**, `test.fail`, ×2) | boundary, negative |
| TC-20 | Task 1 | Signup blocked for empty name, empty email, 2 invalid email formats (×4) | negative |
| TC-21 | Task 2 | Register via UI → logout → log back in with the same account | journey |
| TC-22 | Account | Delete account via UI → old credentials rejected (UI + API) | |
| TC-23 | Security | HTML in the user name is rendered as text, not executed (stored XSS) | security |
| TC-24 | API | verifyLogin without email / without any parameter → 400 (×2) | api, negative |
| TC-25 | API | verifyLogin with GET / DELETE → 405 (×2) | api, negative |
| TC-26 | API | createAccount with an existing email → 400 | api, negative |
| TC-27 | Security | Guest opening `/checkout`, `/payment`, `/payment_done/500`, `/delete_account` is sent to login (**BUG-AE-04**, `test.fail`, ×4) | security, negative |
| TC-28 | Security | Session cookie is `HttpOnly` | security |
| TC-29 | Security | Session cookie is `Secure` (**BUG-AE-06**, `test.fail`) | security |
| TC-30 | Task 2 | Email with surrounding spaces is trimmed, login succeeds | |
| TC-31 | Task 2 | Email in upper case is accepted for login (**BUG-AE-03**, `test.fail`) | |
| TC-32 | Task 1 | Same email in different letter case is rejected as a duplicate (**BUG-AE-03**, `test.fail`) | negative |
| TC-33 | Checkout | Decision table R1: guest + empty cart → no checkout | checkout, negative |
| TC-34 | Checkout | Decision table R3: logged in + empty cart → no Proceed button | checkout, negative |
| TC-35 | Checkout | Decision table R3: `/checkout` with empty cart must not offer Place Order (**BUG-AE-05**, `test.fail`) | checkout, negative |
| TC-36 | Checkout | Payment blocked for each empty required card field (5 classes, one step each) | checkout, negative |

Covered and not-covered areas, risks and next steps are in [TEST_STRATEGY.md](TEST_STRATEGY.md).
