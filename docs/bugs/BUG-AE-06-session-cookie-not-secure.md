# BUG-AE-06: Session cookie is set without the `Secure` flag

| Field | Value |
|---|---|
| **Severity** | Minor (security hardening) |
| **Priority** | Low |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-28 |
| **Found by** | Cookie inspection after login. Tests TC-28 (passes), TC-29 (fails) |
| **Status** | Open. TC-29 is marked `test.fail()` until this is fixed |

## Steps to reproduce
1. Log in on `https://automationexercise.com`.
2. Inspect the `sessionid` cookie (DevTools → Application → Cookies).

## Expected result
`sessionid` has `HttpOnly`, `Secure` and a `SameSite` attribute.

## Actual result
| Cookie | HttpOnly | Secure | SameSite |
|---|---|---|---|
| `sessionid` | ✅ true | ❌ **false** | Lax |

## Impact
Without `Secure`, the browser would send the session id over plain HTTP if the user ever reaches an `http://` URL of the site (for example through an old link before the redirect to HTTPS), where it can be intercepted.

## Suggested fix
For Django: `SESSION_COOKIE_SECURE = True` (and `CSRF_COOKIE_SECURE = True`).
