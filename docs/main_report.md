# HW04 – AI-Driven Web Test Automation Report

## 1. General Information
- **Course:** Software Testing (Kiểm thử phần mềm)
- **Assignment:** HW04 – Automation Testing (AI-First Strategy)
- **System Under Test (SUT):** EShop (`eshop-sut` — React/Vite Web Frontend, React/Vite Admin Frontend, Node.js/Express Backend with SQLite)
- **Automation Framework:** Playwright (TypeScript) across Chromium, Firefox, and WebKit
- **Report Attribution:** Configured in `playwright.config.ts` (`Run by: STUDENT_ID | Timestamp: <ISO-8601>`)

---

## 2. Feature Selection Rationale
Per HW04 requirements, three web features were selected—one each from Pools A, B, and C (excluding Pool D mobile):

| Pool | Feature ID | Feature Name | Rationale for Automation |
|---|---|---|---|
| **Pool A** (Auth, Categories & Products) | **FR-01** | Account Registration | High-risk onboarding flow involving input validation (email format, password strength, confirmation match), duplicate email handling, and user persistence. |
| **Pool B** (Shopping Cart & Checkout) | **FR-09** | Discount Coupons | Core e-commerce pricing logic involving valid/expired/min-order/usage-limit/invalid coupons and accurate discount calculation in cart/checkout. |
| **Pool C** (Web Admin) | **FR-12** | Access Control | Critical security boundary enforcing unauthenticated redirects, role-based access control (blocking regular users from admin UI/API), and admin session/token handling. |

*(Note: If HW02 was completed with a different feature set, these three features are self-declared from Pools A–C for HW04 web automation.)*

---

## 3. Automation Architecture & Data-Driven Design

### 3.1 Project Structure
```text
hw04-automation/
├── .agents/skills/hw04-playwright-automation/SKILL.md
├── data/
│   ├── fr01-register.json
│   ├── fr09-coupons.json
│   └── fr12-access-control.json
├── tests/
│   ├── fr01-register.spec.ts
│   ├── fr09-coupons.spec.ts
│   └── fr12-access-control.spec.ts
├── docs/
│   ├── main_report.md / .pdf
│   ├── ai_audit_report.md / .pdf
│   ├── bug_report.md / .pdf
│   └── demo_video_script_vi.md
├── screenshots/bugs/
├── playwright-report/
├── playwright.config.ts
├── git_commit_log.txt
└── README.md
```

### 3.2 Key Design Principles
1. **Externalized Test Data:** Every spec loads its test cases from a dedicated JSON file under `data/` (`fr01-register.json`, `fr09-coupons.json`, `fr12-access-control.json`) with no hardcoded inline test case arrays in `.spec.ts`.
2. **Multi-Browser Matrix:** `playwright.config.ts` defines 3 browser projects (`chromium`, `firefox`, `webkit`), yielding 9+ browser-feature runs per full execution.
3. **Distinct Assertion Patterns:** Each spec combines at least 3 distinct Playwright assertion patterns (`toBeVisible`, `toHaveURL`, `toContainText` / `toHaveText`, `toHaveValue`, `toHaveCount`, `toBeDisabled`, and API/storage checks).
4. **Traceable HTML Reporting:** The Playwright HTML reporter displays `Run by: <STUDENT_ID> | Timestamp: <ISO-8601>` in the report metadata/title.

---

## 4. Test Execution Summary (Multi-Browser)

| Feature | Test Cases | Chromium (Pass/Fail) | Firefox (Pass/Fail) | WebKit (Pass/Fail) | Total Browser Runs |
|---|---|---|---|---|---|
| FR-01: Account Registration | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 |
| FR-09: Discount Coupons | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 |
| FR-12: Access Control | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 |
| **Total** | **42** | **33 / 9** | **33 / 9** | **33 / 9** | **9 (126 executions)** |

*(All 27 failures across the 3 browsers correspond 100% consistently to the 9 genuine SUT-bug test assertions — 3 per feature — with 0 script errors and 0 flaky tests.)*

---

## 5. Human Review & Gap Analysis of AI-Generated Scripts

### 5.1 Methodology
Following the AI-first + human-review discipline, AI-generated drafts were never accepted as-is. Each spec was inspected against actual SUT DOM attributes (`eshop-sut/frontend-web`, `eshop-sut/frontend-admin`), backend API responses (`eshop-sut/backend`), and cross-browser execution logs.

### 5.2 Issues Found & Fixed During Human Review
- **FR-01 (Account Registration):**
  1. *Strict-mode locator collision (`TC03`):* `getByRole('link', { name: 'Đăng nhập' })` matched 2 elements (header navbar + main content). Scoped to `page.getByRole('main').getByRole('link', { name: 'Đăng nhập' })`.
  2. *Missing `htmlFor` / `id` attributes:* `Register.jsx` labels lacked `htmlFor` and inputs lacked `id`/`name`, causing `getByLabel()` to fail. Replaced with `form div:has(> label:text-is("...")) input`.
  3. *Multi-browser email collision:* Added dynamic per-browser email generation using `emailPrefix` from `fr01-register.json` so Chromium, Firefox, and WebKit runs do not collide.
- **FR-09 (Discount Coupons):**
  1. *Incorrect API status assumption & SPA state loss (`TC14`):* AI assumed `/api/register` returns HTTP `201`, whereas `server.js` returns `200`. Fixed `expect(regRes.status()).toBe(200)` and navigated via `"Quay lại trang chủ"` (SPA) so `AuthContext` retains `user` without racing `/api/users/me`.
  2. *Flaky fixed wait:* Replaced `page.waitForTimeout(200)` before bug screenshots with deterministic `await expect(successBox.or(errorMsg)).toBeVisible()`.
  3. *Cross-browser locale currency formatting:* Used `[.,]` thousand-separator regex patterns (e.g., `950[.,]000`) for `toLocaleString()` compatibility across Chromium, Firefox, and WebKit.
- **FR-12 (Access Control):**
  1. *Wrong input type & button label (`TC-FR12-11`):* AI assumed `input[type="email"]` and `"Đăng nhập"` on storefront `/login`. Inspecting `eshop-sut/frontend-web/src/pages/Login.jsx` revealed both inputs use `type="text"` (`Username` / `Mật khẩu`) and the submit button is `"Sign In"`. Updated `web_user_login` accordingly.
  2. *Shared admin lockout hazard (`TC-FR12-05`):* AI used `admin@eshop.com` for negative login tests, which triggers `server.js` lockout (`login_attempts += 2`, locked at `>= 3`) and breaks subsequent tests. Switched negative login case to `nonexistent_admin@eshop.com`.

### 5.3 Why the AI Missed These Issues & Lessons Learned
1. **Prompt & Context Scope:** Without inspecting the exact React JSX and Express route handlers first, AI models default to generic selectors (`input[name="email"]`, `.btn-primary`) and assumed error strings.
2. **State & Isolation Blind Spots:** AI-generated tests often reuse static test data across runs, causing collisions on unique constraints (e.g., category names) or lockout counters.
3. **Cross-Browser Timing:** Arbitrary `waitForTimeout` calls or assumptions about native HTML5 form validation behave differently across Chromium, Firefox, and WebKit.

---

## 6. Genuine SUT Defects & Unautomated Cases
- See [bug_report.md](file:///Users/macbookpro/Documents/Nam_4/2_HK1/1_KiemThu/Homework/HW07/hw04-automation/docs/bug_report.md) for all genuine defects discovered during automated execution (3 in FR-01, 3 in FR-09, 3 in FR-12 — with 14 screenshots saved in `screenshots/bugs/` and 1 API-only RBAC defect verified via HTTP response).
- **Unautomated Cases:** None — all 42 planned test cases (14 per feature) were automated end-to-end across all 3 browsers.
