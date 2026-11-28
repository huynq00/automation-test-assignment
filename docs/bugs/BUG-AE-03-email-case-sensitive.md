# BUG-AE-03: Email addresses are case-sensitive (duplicate accounts, failed logins)

| Field | Value |
|---|---|
| **Severity** | Major (account integrity) |
| **Priority** | Medium |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-28 |
| **Found by** | Equivalence partitioning of valid email input. Tests TC-31, TC-32 |
| **Status** | Open. TC-31 and TC-32 are marked `test.fail()` until this is fixed |

## Steps to reproduce
**A. Duplicate account**
1. Register `qa.user@example.com`.
2. Start a new signup with `QA.USER@EXAMPLE.COM`.

**B. Login**
1. Register `qa.user@example.com`.
2. Log in with `QA.USER@EXAMPLE.COM` and the correct password.

## Expected result
- Email addresses are compared case-insensitively, as mail providers treat them.
- A: "Email Address already exist!" (the same error as for an exact duplicate).
- B: the user is logged in.

## Actual result
- A: the signup continues to step 2. Through the API, `createAccount` answers `201 User created!`, so the **same mailbox owns two accounts**.
- B: "Your email or password is incorrect!".
- Leading and trailing spaces **are** trimmed (TC-30), so input normalisation exists but does not include letter case.

## Impact
Users who type their email with a capital letter (common on mobile keyboards) cannot log in, and may register a second account by accident. Password reset or order history may then point to the wrong account.

## Suggested fix
Normalise emails to lower case on signup and login (store the normalised value; add a case-insensitive unique index).
