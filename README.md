# Automation Test Assignment: automationexercise.com

End-to-end tests for [automationexercise.com](https://automationexercise.com), written in **Playwright + TypeScript** with the **Page Object Model**.

| | |
|---|---|
| **Tests** | 16 (13 UI + 3 API), covering all 5 required tasks plus extra negative/edge cases |
| **Last local run** | 16 / 16 passed in ~57 s (3 workers, Chromium, 2026-11-27). See [Execution Report](#execution-report) |
| **Stability** | Full suite run 3× back to back (`--repeat-each=3`): 48 / 48 passed, 0 flaky |
| **Bugs found** | 1 security defect: [BUG-AE-01](docs/bugs/BUG-AE-01-password-echoed-in-html.md) |
| **CI** | Pipeline included, but **it cannot pass on GitHub-hosted runners**: the site's Cloudflare bot protection blocks them (HTTP 403 or a "One moment, please..." challenge page). Manual trigger only. Details and evidence in [§8](#8-ci-pipeline) |
| **Strategy** | [TEST_STRATEGY.md](TEST_STRATEGY.md) |

---

## 1. Tech stack

| Tool | Purpose |
|---|---|
| [Playwright Test](https://playwright.dev) 1.65 | Test runner, browser automation, API client, HTML report |
| TypeScript (strict) | Type safety for page objects and test data |
| GitHub Actions | CI pipeline (manual trigger, see §8) |

No extra libraries are needed: test data is generated with Node's built-in `crypto.randomUUID()`.

## 2. Prerequisites

- **Node.js ≥ 18** (developed and run on Node 24; the CI config uses Node 22)
- npm
- Internet access (the tests run against the live public site)

## 3. Setup

```bash
git clone <this-repo-url>
cd automation-test-assignment
npm ci                               # install exact versions from package-lock.json
npx playwright install chromium      # download the browser once
```

## 4. Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run the whole suite headless |
| `npm run test:smoke` | Run only the `@smoke` tests (one per required task) |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:ui` | Open Playwright UI mode (time-travel debugging) |
| `npm run report` | Open the latest HTML report |
| `npm run typecheck` | TypeScript type check (`tsc --noEmit`) |
| `npm run ci` | Type check + full suite (what CI runs) |

Filter by tag or file:

```bash
npx playwright test --grep @checkout          # tags: @smoke @auth @cart @checkout @negative @api @security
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
│   ├── api/account.api.spec.ts
│   ├── auth/register.spec.ts          # TASK 1
│   ├── auth/login.spec.ts             # TASK 2
│   ├── auth/login-negative.spec.ts    # TASK 5
│   ├── cart/add-to-cart.spec.ts       # TASK 3
│   └── checkout/checkout.spec.ts      # TASK 4
├── utils/
│   ├── ad-blocker.ts                  # Blocks Google ad domains (main flakiness source)
│   ├── api-client.ts                  # Wrapper for the site's public API (test data setup/teardown)
│   ├── data-factory.ts                # Unique user generator
│   └── price.ts                       # "Rs. 500" <-> 500
├── playwright.config.ts
├── TEST_STRATEGY.md
└── tsconfig.json
```

## 6. Design decisions

**Page Object Model, with assertions kept in the specs.** Page objects only say *how* to talk to a page. Every `expect` sits in the spec file, so a reviewer can read what each test checks without opening another file.

**Custom fixtures instead of `beforeEach`.** Specs ask for what they need (`async ({ loginPage, registeredUser }) => …`). Playwright builds it, and also cleans it up even when the test fails.

**Independent tests with API-driven test data.**
- `registeredUser` creates a fresh account through `POST /api/createAccount` before the test and deletes it afterwards.
- `newUser` generates unique data for the registration test, and teardown deletes the account it created.

Each test can run alone, in any order and in parallel, and the shared demo database is not left full of test accounts. Registration through the UI is still covered end to end by TC-01.

**Locator strategy.** Locators are chosen in this order of preference:
1. `data-qa` attributes via `getByTestId` (configured with `testIdAttribute: 'data-qa'`)
2. ARIA roles with accessible names (`getByRole('link', { name: 'Logout' })`)
3. Short CSS scoped to a stable container (`#cart_info_table #product-1 .cart_price p`)

There is **no XPath** anywhere in the project.

**Assertions.**
- Web-first assertions only (`toHaveText`, `toHaveURL`, `toHaveCount`…), so they auto-retry and need no `waitForTimeout`.
- Every task checks URL, visible text **and** data, for example cart price × quantity = total, and the checkout address matches the registration data.
- Where the UI could lie, the API is used as a second source of truth: after TC-01 registers through the UI, `verifyLogin` confirms the account really exists in the backend.

**Flakiness handled at the source.** Each one is explained in a code comment:
- **Ads.** Google ads and "vignette" pop-ups are blocked at the network layer.
- **Late jQuery handlers.** Some buttons only work once jQuery has bound their handlers, so the page objects wait for `load` before clicking them (product list, cart, payment form).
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

> **About TC-16.** It is marked `test.fail()` because it documents a known defect ([BUG-AE-01](docs/bugs/BUG-AE-01-password-echoed-in-html.md)). Playwright counts an *expected* failure as passed. Once the site fixes the bug, TC-16 will turn red to remind us to remove the marker.

## 8. CI pipeline

`.github/workflows/playwright.yml` is triggered **manually** (Actions → E2E Tests → Run workflow), with an optional `grep` filter such as `@smoke`.

> ⚠️ **Known limitation: CI cannot pass on GitHub-hosted runners.** automationexercise.com is protected by Cloudflare, which treats GitHub's datacenter IPs as bots. No test ever reaches the real site, so the result says nothing about the test code. The same suite passes locally (see [Execution Report](#execution-report)).
>
> | Run | Setup steps | Tests | What the site returned |
> |---|---|---|---|
> | [45969726523](https://github.com/huynq00/automation-test-assignment/actions/runs/45969726523) (push) | ✅ | ❌ 16/16 | **HTTP 403** from `server: cloudflare`; blank pages in the failure screenshots |
> | [45982554686](https://github.com/huynq00/automation-test-assignment/actions/runs/45982554686) (manual) | ✅ | ❌ 16/16 | **Bot challenge page** titled *"One moment, please..."* (HTML instead of JSON from the API, no site content in the UI) |
>
> Because of this, the automatic `push` / `pull_request` / nightly triggers were removed: a red ❌ on every push would only report the block. The workflow is kept so the pipeline design can be reviewed and reused. The tests deliberately do **not** try to bypass the bot protection.
>
> To run it in CI for real, use a **self-hosted runner** (`runs-on: self-hosted`) on a machine whose IP the site accepts, or point `BASE_URL` at an environment that allows CI traffic. Once that is in place, re-enable `push`, `pull_request` and a nightly `schedule`.

Steps: `npm ci` → type check → install Chromium → run tests → write a pass/fail/flaky/duration table to the job summary → upload the HTML report (always) and the traces/videos (on failure) as artifacts.

## 9. Test case overview

| ID | Task | Title | Tags |
|---|---|---|---|
| TC-01 | 1 | New user registers, is logged in, then logs out | smoke |
| TC-02 | 1 | Signup with an existing email shows an error | negative |
| TC-03 | 2 | Registered user logs in (username shown) and logs out | smoke |
| TC-04 | 5 | Wrong password shows an error | smoke, negative |
| TC-05 | 5 | Unregistered email shows an error | negative |
| TC-06 | 5 | Password with the wrong letter case is rejected | negative |
| TC-07 | 5 | Empty login form is blocked by HTML5 validation | negative |
| TC-08 | 3 | 2 products → cart shows correct name, price, quantity, total | smoke |
| TC-09 | 3 | Quantity from the product detail page → cart quantity and total | |
| TC-10 | 3 | Adding the same product twice merges into one row (qty 2) | |
| TC-11 | 4 | Login → add products → verify address and order → pay → order placed | smoke |
| TC-12 | 4 | Guest checkout asks the user to register / log in | negative |
| TC-13–15 | API | verifyLogin valid / invalid / after delete | api |
| TC-16 | 5 | Wrong password is not echoed into the HTML (known bug) | security |

Covered and not-covered areas, risks and next steps are in [TEST_STRATEGY.md](TEST_STRATEGY.md).
