# HW04 – AI Audit Report & Critique

## 1. AI Usage Declaration
**Declaration:** I used AI tools for the following tasks:
- Inspecting SUT frontend/backend source code to extract exact selectors, routes, and validation rules.
- Designing externalized JSON test data files (`fr01-register.json`, `fr09-coupons.json`, `fr12-access-control.json`) covering positive, negative, and edge cases.
- Generating initial Playwright TypeScript data-driven test scripts (`fr01-register.spec.ts`, `fr09-coupons.spec.ts`, `fr12-access-control.spec.ts`) and `playwright.config.ts`.
- Iteratively reviewing, debugging, and fixing selector/timing/isolation issues across Chromium, Firefox, and WebKit.
- Packaging the reusable Agent Skill (`hw04-playwright-automation`) and drafting documentation/reports.

**Tools Declared:**
- Antigravity / Gemini AI Coding Assistant
- Playwright (`@playwright/test`) with HTML Reporter

---

## 2. AI Interaction Log

| # | AI Tool | Date & Time | Prompt Summary | AI Output & Human Review Action |
|---|---|---|---|---|
| 1 | Antigravity AI | 2026-12-11 14:24 | Inspect `eshop-sut` backend and frontends, install Playwright, and configure `playwright.config.ts` with Chromium, Firefox, WebKit, and `Run by: STUDENT_ID \| Timestamp` HTML report metadata. | Generated `playwright.config.ts` and verified 3 browser projects and SUT ports (3000, 5173, 5174). |
| 2 | Antigravity AI | 2026-12-11 14:27 | Inspect `frontend-web` & `backend` for FR-01 (Account Registration), design `data/fr01-register.json` (>=12 cases), and generate data-driven `tests/fr01-register.spec.ts` with >=3 assertion patterns. | Generated 14-case JSON & spec; human review scoped strict-mode `Đăng nhập` locator (`TC03`), replaced `getByLabel` with `form div:has(> label)` selectors, and added per-browser dynamic emails. Verified 11 pass / 3 SUT-bug fail per browser. |
| 3 | Antigravity AI | 2026-12-11 14:27 | Inspect `frontend-web` & `backend` for FR-09 (Discount Coupons), design `data/fr09-coupons.json` (>=12 cases), and generate data-driven `tests/fr09-coupons.spec.ts` with >=3 assertion patterns. | Generated 14-case JSON & spec; human review fixed `/api/register` status check (`200` not `201`), used SPA navigation for `AuthContext`, replaced `waitForTimeout(200)` with deterministic assertions, and used locale-safe `[.,]` currency regex. Verified 11 pass / 3 SUT-bug fail per browser. |
| 4 | Antigravity AI | 2026-12-11 14:27 | Inspect `frontend-admin`, `frontend-web` & `backend` for FR-12 (Access Control), design `data/fr12-access-control.json` (>=12 cases), and generate data-driven `tests/fr12-access-control.spec.ts` with >=3 assertion patterns. | Generated 14-case JSON & spec; human review fixed storefront `/login` selectors (`type="text"` `Username` + `"Sign In"` button) and switched `TC-FR12-05` to `nonexistent_admin@eshop.com` to avoid locking `admin@eshop.com`. Verified 11 pass / 3 SUT-bug fail per browser. |
| 5 | Antigravity AI | 2026-12-11 14:26 | Create reusable Agent Skill `hw04-playwright-automation`, compile verification results, bug report, main report, and demo script. | Generated `SKILL.md` and structured reports; verified against actual Playwright execution outputs. |

---

## 3. Mandatory AI Critique (200–300 words)

While collaborating with AI to build the Playwright test suite for EShop, the AI proved effective at scaffolding data-driven loops, TypeScript boilerplate, and multi-browser configurations quickly. However, it exhibited several recurring weaknesses. First, without explicit source-code grounding, the AI tended to assume generic DOM selectors, toast messages, and API status codes rather than the exact Vietnamese/English labels and component structures implemented in `eshop-sut`. Second, it frequently underestimated stateful test dependencies: for example, duplicate email registrations in FR-01 can collide across repeated runs if unique identifiers are not generated dynamically, and coupon usage limits or cart state in FR-09 can pollute subsequent test cases if cleanup is omitted. Third, AI-generated scripts occasionally relied on optimistic timing or single-browser assumptions, overlooking subtle differences in how Chromium, Firefox, and WebKit handle native form validation and focus events.

The AI failed to catch these issues on its own because language models generate plausible patterns from training priors rather than executing against the live DOM and SQLite state. When a prompt lacks exact component markup or state-reset constraints, the model fills gaps with standard conventions that break against a real application.

The key principle I learned is **code-grounded, iterative verification**: never treat AI as a one-shot test generator. Always require inspecting the SUT source code first, separate test data from test logic, run tests across all target browsers, and audit every failure to distinguish a brittle script from a genuine product defect.
