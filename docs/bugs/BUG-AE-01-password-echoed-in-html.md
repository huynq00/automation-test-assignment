# BUG-AE-01: Submitted password is echoed back into the HTML after a failed login

| Field | Value |
|---|---|
| **Severity** | Major (security / information exposure) |
| **Priority** | Medium |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-27 |
| **Found by** | Automated test TC-16 (`tests/auth/login-negative.spec.ts`) |
| **Status** | Open. TC-16 is marked `test.fail()` until this is fixed |

## Steps to reproduce
1. Open `https://automationexercise.com/login`.
2. Enter a registered email and a **wrong** password, for example `MySecret-wrong`.
3. Click **Login**.
4. View the page source (`Ctrl+U`) or inspect the password input.

## Expected result
- The error "Your email or password is incorrect!" is displayed.
- The password field is empty, and the submitted password does **not** appear anywhere in the HTML response.

## Actual result
- The error is displayed (correct).
- The server-rendered HTML contains the password in plain text:
  ```html
  <input type="password" name="password" data-qa="login-password" value="MySecret-wrong" required>
  ```

## Impact
- The password (often a near-miss of the real one) is stored in plain text in the HTML response. It can end up in browser or proxy caches, in "view source", in screenshots or error-monitoring tools that capture the DOM, and in any XSS payload that reads the DOM.
- This goes against OWASP ASVS guidance that credentials must never be reflected back to the client.

## Evidence
Playwright assertion output from TC-16:
```
Expected: ""
Received: "Pw!3444a9e4-wrong"
locator resolved to <input required="" type="password" name="password" data-qa="login-password" value="Pw!3444a9e4-wrong"/>
```

## Suggested fix
Do not pass the submitted password back into the login template context. Re-render only the email.
