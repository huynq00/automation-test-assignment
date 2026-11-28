# BUG-AE-05: A logged-in user with an empty cart can reach "Place Order" (Rs. 0 order)

| Field | Value |
|---|---|
| **Severity** | Minor (business logic) |
| **Priority** | Medium |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-28 |
| **Found by** | Decision table for checkout preconditions (rule R3). Test TC-35 |
| **Status** | Open. TC-35 is marked `test.fail()` until this is fixed |

## Steps to reproduce
1. Log in. Make sure the cart is empty ("Cart is empty!").
2. Open `/checkout` directly.

## Expected result
Checkout is not possible with an empty cart: the user is sent back to the cart (the cart page correctly hides "Proceed To Checkout", TC-34).

## Actual result
The checkout page shows **"Total Amount Rs. 0"** and an active **"Place Order"** link that leads to the payment form.

## Impact
Empty (Rs. 0) orders can be created, which pollutes order data and reports, and shows that checkout rules are enforced only by hiding a button.

## Suggested fix
On the server, reject `/checkout` and order creation when the cart is empty.
