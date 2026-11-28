# BUG-AE-04: Checkout and account pages are served to anonymous visitors

| Field | Value |
|---|---|
| **Severity** | Major (access control) |
| **Priority** | High |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-28 |
| **Found by** | Error guessing (direct URL access). Test TC-27 (4 pages) |
| **Status** | Open. TC-27 is marked `test.fail()` until this is fixed |

## Steps to reproduce
In a fresh browser (not logged in), open each URL directly:

| URL | What the guest sees |
|---|---|
| `/checkout` | "Address Details" and "Review Your Order" page |
| `/payment` | Card payment form |
| `/payment_done/500` | **"ORDER PLACED!"** confirmation for an order that does not exist |
| `/delete_account` | **"ACCOUNT DELETED!"** although there is no account |

All return HTTP 200.

## Expected result
The visitor is redirected to `/login` (or gets 403), as the UI itself does when a guest clicks "Proceed To Checkout" (TC-12).

## Impact
- The only protection is in the UI: anyone who knows the URL skips it.
- A fake "ORDER PLACED!" page can be linked to and used to mislead users (for example in phishing or false complaints).
- Any future server-side action on these pages would be reachable without authentication.

## Suggested fix
Add a server-side login check (for Django: `@login_required`) to the checkout, payment, payment-done and delete-account views.
