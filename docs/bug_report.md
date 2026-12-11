# HW04 – Bug Report (EShop SUT)

This document records genuine System Under Test (SUT) defects uncovered during automated Playwright testing across **FR-01 (Account Registration)**, **FR-09 (Discount Coupons)**, and **FR-12 (Access Control)**.

---

## Summary (8 Genuine SUT Defects)

| Bug ID | Feature | Severity | Summary | Screenshot |
|---|---|---|---|---|
| **BUG-FR01-01** | FR-01 | High | Password regex in `Register.jsx` requires whitespace `\s` and rejects `!` (`Test1234!`) | [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png) |
| **BUG-FR01-02** | FR-01 | High | Registration accepts invalid email format (`not-an-email-format`, HTTP 200) | [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png) |
| **BUG-FR01-03** | FR-01 | Critical | `POST /api/register` allows duplicate email registration (`test@eshop.com`, HTTP 200) | [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png) |
| **BUG-FR09-01** | FR-09 | Critical | Percentage coupon formula uses `1 - discount_value` instead of `discount_value / 100` (`SAVE10` inflates total to `10,000,000 ₫`) | [fr09-bug-percent-formula-chromium.png](../screenshots/bugs/fr09-bug-percent-formula-chromium.png) |
| **BUG-FR09-02** | FR-09 | Medium | Minimum order check uses `>` instead of `>=`, rejecting exact-minimum orders (`BIGBUY` 500,000 ₫) | [fr09-bug-min-order-boundary-bigbuy-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png) |
| **BUG-FR09-03** | FR-09 | Medium | Minimum order check uses `>` instead of `>=`, rejecting exact-minimum orders (`VIP100` 300,000 ₫) | [fr09-bug-min-order-boundary-vip100-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png) |
| **BUG-FR12-01** | FR-12 | Critical | `GET /api/admin/users` (and `/api/admin/*`) returns HTTP 200 to a regular user JWT instead of 403 Forbidden | *(API response verified via Playwright)* |
| **BUG-FR12-02** | FR-12 | Critical | Admin UI loads full `EShop Admin` dashboard when a regular user JWT is stored in `localStorage.adminToken` | [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png) |
| **BUG-FR12-03** | FR-12 | High | Unauthenticated visit to `/profile` renders the Profile page instead of redirecting to `/login` | [fr12-bug-unauth-profile.png](../screenshots/bugs/fr12-bug-unauth-profile.png) |

*(Note: `BUG-FR09-02` and `BUG-FR09-03` share the same root cause `>` vs `>=` in `POST /api/apply-coupon`, verified on two distinct coupons `BIGBUY` and `VIP100`.)*

---

## Detailed Bug Entries

### BUG-FR01-01: Password regex requires whitespace and rejects special characters (`!`)
- **Feature / Test Case:** FR-01 / `TC11`
- **Severity:** High
- **Environment:** Web Storefront (`http://localhost:5173/register`), Backend (`http://localhost:3000`)
- **Steps to Reproduce:**
  1. Navigate to `/register`.
  2. Fill in a valid unique email and name.
  3. Enter password `Test1234!` (8+ chars, uppercase, lowercase, digit, special char `!`).
  4. Submit the registration form.
- **Expected Result:** Password `Test1234!` is accepted and registration succeeds.
- **Actual Result:** `Register.jsx` regex requires whitespace (`\s`) and rejects `!`, failing validation contrary to the UI password requirement.
- **Screenshot:** [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png)

### BUG-FR01-02: Invalid email format accepted without validation
- **Feature / Test Case:** FR-01 / `TC12`
- **Severity:** High
- **Environment:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Steps to Reproduce:**
  1. Navigate to `/register`.
  2. Enter `not-an-email-format` in the email field and a valid password.
  3. Submit the form.
- **Expected Result:** Client or server rejects the invalid email format with a validation error (HTTP 4xx).
- **Actual Result:** `Register.jsx` uses `type="text"` without email format validation, and `POST /api/register` accepts `not-an-email-format` with HTTP 200.
- **Screenshot:** [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png)

### BUG-FR01-03: Duplicate email registration allowed
- **Feature / Test Case:** FR-01 / `TC13`
- **Severity:** Critical
- **Environment:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Steps to Reproduce:**
  1. Register or use an existing email (`test@eshop.com`).
  2. Submit `/register` again with `test@eshop.com`.
- **Expected Result:** Server rejects duplicate email registration with HTTP 400/409 and UI displays an error.
- **Actual Result:** `POST /api/register` and the `users` table lack a `UNIQUE` / duplicate check, returning HTTP 200 and creating a duplicate account.
- **Screenshot:** [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png)

### BUG-FR09-01: Percentage coupon formula miscalculates discount (`1 - discount_value`)
- **Feature / Test Case:** FR-09 / `TC04`
- **Severity:** Critical
- **Environment:** Web Storefront (`http://localhost:5173/cart` or `/checkout`), Backend (`POST /api/apply-coupon`)
- **Steps to Reproduce:**
  1. Add items totaling `1,000,000 ₫` to the cart.
  2. Apply percentage coupon `SAVE10` (`10%` off).
- **Expected Result:** Discount is `100,000 ₫` and final total is `900,000 ₫`.
- **Actual Result:** `server.js` computes `total_amount * (1 - coupon.discount_value)` instead of `discount_value / 100`, resulting in `-9,000,000 ₫` savings and a `10,000,000 ₫` final total.
- **Screenshot:** [fr09-bug-percent-formula-chromium.png](../screenshots/bugs/fr09-bug-percent-formula-chromium.png)

### BUG-FR09-02 & BUG-FR09-03: Minimum order boundary uses `>` instead of `>=`
- **Feature / Test Case:** FR-09 / `TC11` (`BIGBUY`), `TC12` (`VIP100`)
- **Severity:** Medium
- **Environment:** Web Storefront, Backend (`POST /api/apply-coupon`)
- **Steps to Reproduce:**
  1. Build a cart with subtotal exactly equal to `500,000 ₫` and apply `BIGBUY` (min order `500,000 ₫`).
  2. Build a cart with subtotal exactly equal to `300,000 ₫` and apply `VIP100` (min order `300,000 ₫`).
- **Expected Result:** Orders matching the exact minimum order amount are eligible for the coupon.
- **Actual Result:** `POST /api/apply-coupon` checks `total_amount > coupon.min_order_amount` instead of `>=`, rejecting both exact-minimum orders.
- **Screenshots:**
  - [fr09-bug-min-order-boundary-bigbuy-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png)
  - [fr09-bug-min-order-boundary-vip100-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png)

### BUG-FR12-01: Admin API endpoints lack role check (`req.user.role === 'admin'`)
- **Feature / Test Case:** FR-12 / `TC-FR12-12`
- **Severity:** Critical
- **Environment:** Backend (`GET /api/admin/users`)
- **Steps to Reproduce:**
  1. Authenticate as a regular customer (`role: 'user'`) and obtain a valid JWT.
  2. Send `GET /api/admin/users` with `Authorization: Bearer <user_jwt>`.
- **Expected Result:** Server returns HTTP `403 Forbidden`.
- **Actual Result:** `server.js` only runs `authenticateToken` without verifying `req.user.role === 'admin'`, returning HTTP `200` with all user records.

### BUG-FR12-02: Admin UI renders dashboard for regular user token
- **Feature / Test Case:** FR-12 / `TC-FR12-13`
- **Severity:** Critical
- **Environment:** Web Admin (`http://localhost:5174`)
- **Steps to Reproduce:**
  1. Inject a regular customer JWT into `localStorage.adminToken` on `http://localhost:5174`.
  2. Navigate to the Admin dashboard.
- **Expected Result:** Access is denied and the user is redirected to Admin login.
- **Actual Result:** The full `EShop Admin` dashboard renders without role verification.
- **Screenshot:** [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png)

### BUG-FR12-03: Unauthenticated `/profile` route is not protected
- **Feature / Test Case:** FR-12 / `TC-FR12-14`
- **Severity:** High
- **Environment:** Web Storefront (`http://localhost:5173/profile`)
- **Steps to Reproduce:**
  1. Clear `localStorage` / cookies (unauthenticated state).
  2. Navigate directly to `http://localhost:5173/profile`.
- **Expected Result:** User is redirected to `/login`.
- **Actual Result:** The Profile page renders directly without authentication.
- **Screenshot:** [fr12-bug-unauth-profile.png](../screenshots/bugs/fr12-bug-unauth-profile.png)
