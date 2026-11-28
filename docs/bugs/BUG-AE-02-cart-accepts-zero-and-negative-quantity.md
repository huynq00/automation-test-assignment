# BUG-AE-02: Cart accepts zero and negative quantities, producing Rs. 0 and negative totals

| Field | Value |
|---|---|
| **Severity** | Major (data integrity / pricing) |
| **Priority** | High |
| **Environment** | https://automationexercise.com, Chromium (Playwright 1.65), 2026-11-27 |
| **Found by** | Boundary value analysis, automated test TC-19 (`tests/cart/quantity-boundary.spec.ts`) |
| **Status** | Open. TC-19 is marked `test.fail()` until this is fixed |

## Steps to reproduce
1. Open `https://automationexercise.com/product_details/1` (Blue Top, Rs. 500).
2. Set **Quantity** to `-1` (or `0`).
3. Click **Add to cart**. The "Added!" modal appears.
4. Open the cart (`/view_cart`).

## Expected result
- A quantity below 1 is rejected (the input itself declares `min="1"`) with a validation message.
- Nothing is added to the cart.

## Actual result
| Quantity entered | Cart line |
|---|---|
| `0` | Blue Top, quantity **0**, total **Rs. 0** |
| `-1` | Blue Top, quantity **-1**, total **Rs. -500** |

Quantities also accumulate on the same line: adding `-1` to an existing line of `1` leaves `0`.

## Root cause (observed)
- The quantity `<input type="number" min="1">` is **not inside a `<form>`**, so the browser never runs constraint validation on it.
- The AJAX call `GET /add_to_cart/{id}?quantity=-1` is accepted by the server with no server-side check.

## Impact
- A negative line total can reduce the order total. Whether checkout accepts it was not tested, to avoid placing manipulated orders on a shared site.
- Client-side `min` alone is not a control: the server must validate the quantity.

## Suggested fix
Validate `quantity >= 1` (and a sensible maximum) on the server in `/add_to_cart`, and show a validation message on the product page.
