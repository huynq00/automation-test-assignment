# Test Strategy: automationexercise.com E2E Automation

| | |
|---|---|
| **System under test** | https://automationexercise.com: a public demo e-commerce site, shared by all users, with no staging environment we control |
| **Framework** | Playwright Test + TypeScript, Page Object Model, GitHub Actions |
| **Time-box** | 48 hours (take-home) |
| **Result** | 16 automated tests, 16/16 passed, 0 flaky over 3 consecutive full runs, 1 defect found |

---

## 1. Scope of automation

### 1.1 Objective
Automate the 5 business-critical user journeys requested (Register, Login, Add to Cart, Checkout, Negative Login). The suite should:
- prove each journey works end to end, with assertions on **URL, visible text and data**;
- be **independent, repeatable and parallel-safe** on a shared public environment;
- be easy to extend: a new page means one page object, a new test means one spec that reuses existing fixtures.

### 1.2 In scope

| Area | Level | Notes |
|---|---|---|
| Registration (UI) | E2E UI | Full 2-step form, account created, logged-in state, logout |
| Login / Logout | E2E UI | Positive and negative, username display, session ends after logout |
| Cart | E2E UI | Add from listing and from the detail page, quantity merge, name / price / qty / line total |
| Checkout and payment | E2E UI | Address verification (delivery and billing), order review and total, payment, confirmation, cart emptied |
| Account API | API | `createAccount`, `verifyLogin`, `deleteAccount`, used for **test data** and as a second source of truth |
| Browser | Chromium (desktop 1280×720) | |

### 1.3 Out of scope (for this time-box)
- Visual, layout or responsive testing; mobile viewports
- Cross-browser (Firefox and WebKit). The config supports it with one line per browser, but runs were not stabilised for it
- Performance, load and security testing beyond the single finding in §6
- Real payment processing (the site accepts any card data; there is no gateway to test)
- Third-party content (Google ads, YouTube links)

## 2. Approach

### 2.1 Test design techniques
- **Use-case / scenario testing** for the 5 required journeys (the happy paths).
- **Equivalence partitioning** for login. Invalid credentials are split into partitions: wrong password, unknown email, password with the wrong case, empty fields. There is one test per partition (TC-04 to TC-07), written data-driven where the steps are identical.
- **Boundary / state-based** checks for the cart: quantity 1 versus N, the same product added twice (merge versus duplicate row), and the cart state after an order (it must be empty).
- **Error guessing**: duplicate email at signup, guest checkout, and whether a rejected password is reflected back into the page (this is what found BUG-AE-01).

### 2.2 Test data strategy
| Data | Source | Why |
|---|---|---|
| Users | Generated per test (`buildUser()`: timestamp + UUID email). Created through the **API** in a fixture and **deleted in teardown** | No collisions between parallel workers or CI runs; no dependency on test order; no accounts left behind in a shared DB |
| Products | `test-data/products.json` (id, name, price). The listing page is also asserted against it | If the catalogue changes, the test fails early with a clear message instead of a confusing cart mismatch |
| Payment card | `test-data/payment.json` | Static dummy card; the site does not validate it |

TASK 2 says "login with the account just created". We create that account through the API right before the test, instead of chaining the test to TC-01. This keeps the Login test meaningful (it fails only for login bugs) and lets it run on its own and in parallel. The full UI registration is still covered by TC-01.

### 2.3 Assertion strategy
- Every step checks **where we are** (`toHaveURL`), **what the user sees** (`toHaveText`, `toBeVisible`) and **that the data is right**:
  - cart: name, price, quantity, and line total = price × quantity
  - checkout: the address equals the registration data, and the order total equals the sum of the items
- Negative tests also check what must **not** happen: the user is not logged in and the URL is unchanged.
- An API cross-check is used where the UI alone could be misleading (TC-01 confirms the account really exists in the backend).
- Only web-first, auto-retrying assertions are used. There are no fixed `waitForTimeout` sleeps.

## 3. Test cases covered

| ID | Required task | Scenario | Type |
|---|---|---|---|
| TC-01 | 1: Register | Home → Signup/Login → 2-step registration → "Account Created!" → logged in as the user → API confirms → Logout | Positive, smoke |
| TC-02 | 1 | Signup with an already-registered email → "Email Address already exist!" | Negative |
| TC-03 | 2: Login | Login → home URL, "Logged in as {name}", Logout/Delete links visible → Logout → session gone | Positive, smoke |
| TC-04 | 5: Negative | Wrong password → red error message, stays on /login, not logged in | Negative, smoke |
| TC-05 | 5 | Unregistered email → error | Negative |
| TC-06 | 5 | Correct password in the wrong letter case → error (the password is case-sensitive) | Negative |
| TC-07 | 5 | Empty form → blocked by HTML5 `required`, not submitted | Negative |
| TC-08 | 3: Cart | Add 2 products from the listing → cart has exactly 2 rows with correct name / price / qty / total | Positive, smoke |
| TC-09 | 3 | Quantity 4 from the product detail page → cart qty 4, total = 4 × price | Positive |
| TC-10 | 3 | Same product added twice → 1 row, qty 2 | Edge |
| TC-11 | 4: Checkout | Login → 2 products → checkout → delivery and billing address = user data → items and total → comment → pay → "Your order has been placed successfully!" → "Order Placed!" page → cart emptied | Positive, smoke |
| TC-12 | 4 | Guest clicks Proceed To Checkout → "Register / Login" modal, no navigation | Negative |
| TC-13 | API | `verifyLogin` with valid credentials → "User exists!" | API |
| TC-14 | API | `verifyLogin` with a wrong password → 404 "User not found!" | API, negative |
| TC-15 | API | Deleted account can no longer log in | API, negative |
| TC-16 | 5 | Wrong password must not be echoed into the HTML: **fails, BUG-AE-01** (`test.fail()`) | Security |

## 4. Test cases not covered (backlog, by priority)

| Priority | Scenario | Why it is not automated yet |
|---|---|---|
| High | Delete account through the UI (TC-01 currently cleans up via the API) | Time-box; quick to add |
| High | Remove a product from the cart; change quantity in the cart | Time-box |
| High | Registration field validation (required fields, email format, password rules) | Needs a test design per field; better done as a data-driven suite |
| Medium | Checkout with a different billing address | The site always copies the registration address; there is no UI to change it |
| Medium | Download invoice after an order (file name and content) | Needs download handling and parsing of the invoice |
| Medium | Cart persistence: guest cart → login → cart kept | Unclear business rule; needs clarification first |
| Medium | Search products, category and brand filters, product reviews | Not in the assignment scope |
| Medium | Contact Us form with file upload, newsletter subscription | Not in the assignment scope |
| Low | Payment card validation (expired card, wrong CVC) | The site accepts anything; nothing to assert until real validation exists |
| Low | Cross-browser (Firefox, WebKit), mobile viewport | See §7 |
| Low | Accessibility checks (axe-core) | See §7 |

## 5. Automation risk analysis

| # | Risk | Likelihood | Impact | Mitigation in this project |
|---|---|---|---|---|
| R1 | **Third-party ads** (Google vignette pop-ups, late iframes) cover elements or shift the layout, causing random click failures | High | High | All ad domains are aborted at the network layer (`utils/ad-blocker.ts`) for every test |
| R2 | **Shared public environment**: other people create the same data, the DB fills up, the site may be reset | High | Medium | Unique email per test; API setup and **teardown** of every account; no reliance on pre-existing data |
| R3 | **No control over deployments**: the site can change markup or text at any time, with no versioning or changelog | Medium | High | Stable `data-qa` / role locators; locators kept in one place (page objects). A nightly CI run would catch changes without commits, but is blocked for now (R11) |
| R4 | **Race between Playwright and page scripts**: a click lands before jQuery binds its handler; it "succeeds" but nothing happens | Medium | High | Found during a 3× repeat run. Fixed with an explicit `waitForPageReady()` in the page objects before JS-dependent actions (add to cart, proceed to checkout, payment form) |
| R5 | **Transient UI**: the "Your order has been placed successfully!" message exists for only a few ms before the redirect | High | Medium | A `submit` listener on `document` records the message state right after the site's handler runs and reports it via `exposeBinding`. A first version that held the POST with `page.route` proved flaky: Playwright pauses DOM queries during a pending navigation, and holding the request kept that navigation pending |
| R6 | **The API always returns HTTP 200**; the real status is in the JSON body | Certain | Medium | Assertions check the body's `responseCode` and `message`, not the HTTP status |
| R7 | **Unstable demo server**: slowness, HTTP 503, "This website is under heavy load (queue full)" pages and Cloudflare 520 errors, all observed on 2026-11-27 | High | High | API setup calls retry on 5xx (up to 3 attempts, never on 4xx); account cleanup never fails a test (it becomes a `cleanup-warning` annotation); 15 s / 30 s timeouts; 1 retry **in CI only**, so a flaky pass is reported as "flaky" and not hidden. UI pages that return "queue full" are **not** retried inside the test: that would hide real outages |
| R8 | **Rate limiting or bot protection** under heavy parallel runs | Low | High | Workers are capped (3 locally, 2 in CI); API setup reduces UI traffic |
| R9 | **Test data drift**: product names or prices change | Low | Medium | The listing is asserted against `products.json` first, so the failure points at the data |
| R11 | **CI blocked by bot protection**: Cloudflare blocks GitHub-hosted runner IPs, either with HTTP 403 or with a "One moment, please..." challenge page, so all tests fail in GitHub Actions regardless of code | Certain (on GitHub-hosted runners) | High | Proven with trace evidence in runs 45969726523 (403) and 45982554686 (challenge page). Automatic CI triggers removed to avoid a misleading red status; pipeline kept for manual / self-hosted use (README §8). Bypassing the bot protection is deliberately out of scope |
| R10 | **False confidence**: a test passes but checks too little | Medium | High | Assertions on URL, text and data; negative tests also check that the user is *not* logged in; API cross-check |

## 6. Defects found

| ID | Title | Severity | Test |
|---|---|---|---|
| [BUG-AE-01](docs/bugs/BUG-AE-01-password-echoed-in-html.md) | Submitted password echoed in plain text into the HTML after a failed login | Major (security) | TC-16 |

Other observations (not filed as bugs, but worth raising):
- The API returns HTTP 200 for every outcome (R6), which breaks standard HTTP semantics.
- The order confirmation message is unhidden by JavaScript just before navigation (R5), so a real user never sees it.
- Availability: under moderate load the site returns 503, "queue full" or 520 pages (R7), and it blocks datacenter IPs (R11).

## 7. Improvements with more time

1. **Make CI run for real:** self-hosted runner or an environment that allows CI traffic, then re-enable push / PR / nightly triggers (R11).
2. **Cross-browser and mobile:** add Firefox, WebKit and a `Pixel 7` project in `playwright.config.ts`. Run all of them nightly and Chromium only on PRs.
3. **Authenticated state reuse:** log in once per worker with `storageState` for tests where login is a precondition, not the feature under test (TC-11). This saves about 4 s per test.
4. **Publish the HTML report** to GitHub Pages from CI, and post a summary comment on PRs.
5. **Notifications:** post nightly failures to Slack or Teams.
6. **Fill the backlog in §4**, starting with the High items.
7. **Data-driven registration validation** from a CSV or JSON table.
8. **Accessibility:** run `@axe-core/playwright` on the key pages.
9. **Visual regression:** `toHaveScreenshot()` on stable regions (the header and the cart table) with ads masked.
10. **Allure report** if stakeholders want history and trend charts.
11. **Linting:** ESLint with `eslint-plugin-playwright` and Prettier, plus a pre-commit hook, so style and common mistakes (missing `await`, `page.waitForTimeout`) are caught before review.
12. **Contract tests** for the remaining public API endpoints (products, brands, search).
