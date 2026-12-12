---
name: hw04-playwright-automation
description: Reusable workflow for generating, reviewing, and executing data-driven, multi-browser Playwright TypeScript test suites with externalized JSON/CSV test data, HTML report attribution, human-review gap analysis, and bug reporting.
---

# Data-Driven Multi-Browser Playwright Automation Skill

Use this skill when automating end-to-end web features with Playwright (TypeScript) under an AI-first + human-review discipline.

## Prerequisites
- Node.js >= 18 and `@playwright/test` installed with Chromium, Firefox, and WebKit browsers.
- Running System Under Test (SUT) frontend and backend servers.
- Environment variable `STUDENT_ID` set for HTML report attribution (defaults to `STUDENT_ID` if unset).

## Workflow

### Step 1: Inspect the SUT Before Prompting or Coding
Never guess selectors, routes, or API payloads. Before writing test data or specs:
1. Inspect the frontend components/routes for the target feature to identify exact DOM attributes (`data-testid`, `id`, `name`, `role`, `placeholder`, button labels, error message text).
2. Inspect backend routes/controllers to confirm validation rules, HTTP status codes, rate limits/lockout thresholds, and state persistence.
3. Document any test isolation requirements (e.g., unique emails/names per run, DB reset, or cleanup hooks in `afterEach`/`afterAll`).

### Step 2: Design Externalized Test Data (`data/<feature>.json` or `.csv`)
- Store **all** test cases in `data/<feature>.json` (or `.csv`). **Never** hardcode inline test case arrays inside `.spec.ts`.
- Include at least **12 test cases** per feature covering:
  - **Positive / Happy-path** cases (valid inputs, expected state transitions).
  - **Negative / Validation** cases (empty fields, invalid formats, unauthorized access, boundary violations).
  - **Edge / Security / State** cases (whitespace trimming, special characters/XSS payloads, duplicate entries, stock limits, lockout thresholds).
- Schema per test case (flat JSON structure with dynamic prefix support to isolate runs across browsers):
  ```json
  {
    "id": "TC01",
    "title": "Descriptive test case title",
    "category": "positive | negative | edge",
    "emailPrefix": "fr01_tc01",
    "action": "register",
    "expectedOutcome": "success",
    "expectedUrl": "/login",
    "expectedStatus": 200
  }
  ```

### Step 3: Generate Data-Driven Playwright Spec (`tests/<feature>.spec.ts`)
- Import the JSON/CSV data file and iterate with `for (const tc of testCases)` inside `test.describe(...)`.
- Use **at least 3 distinct assertion patterns**, for example:
  1. Visibility & state: `expect(locator).toBeVisible()`, `toBeDisabled()`, `toBeHidden()`
  2. Text & values: `expect(locator).toContainText(...)`, `toHaveText(...)`, `toHaveValue(...)`
  3. Navigation, counts & API/storage: `expect(page).toHaveURL(...)`, `expect(locator).toHaveCount(...)`, `expect(response.status()).toBe(...)`, `localStorage` checks.
- Avoid arbitrary `waitForTimeout(...)` and fragile deep CSS/XPath chains. Prefer semantic locators (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`), or scoped form/label locators when the SUT lacks `htmlFor`/`data-testid`, paired with Playwright auto-waiting assertions.
- On unexpected failure or genuine SUT defect, capture a screenshot in `screenshots/bugs/` for the bug report.

### Step 4: Configure Multi-Browser Execution & Report Attribution
In `playwright.config.ts`:
- Define at least 3 projects: `chromium`, `firefox` (with `firefoxUserPrefs` for local ports `3000,5173,5174` and `network.proxy.type: 0`), and `webkit`, plus `NO_PROXY=localhost,127.0.0.1` to prevent local proxy interference:
  ```ts
  process.env.NO_PROXY = process.env.NO_PROXY
    ? `${process.env.NO_PROXY},localhost,127.0.0.1`
    : 'localhost,127.0.0.1';
  ```
- Enable the HTML reporter (`reporter: [['html', { open: 'never' }]]`) and attach attribution metadata:
  ```ts
  const studentId = process.env.STUDENT_ID || 'STUDENT_ID';
  const runTimestamp = new Date().toISOString();
  // Surface "Run by: <studentId> | Timestamp: <runTimestamp>" in report metadata/title
  ```
- Run the full suite across all browsers:
  ```bash
  STUDENT_ID=<your_id> npx playwright test
  ```

### Step 5: Human Review & Refinement (Mandatory)
Critically audit every AI-generated script against these failure modes:
1. **Selector fragility**: Replace brittle CSS/text selectors with semantic locators.
2. **Flaky timing**: Replace `waitForTimeout` with `waitForResponse`, `waitForURL`, or web-first assertions.
3. **Weak or missing assertions**: Verify not just that a click succeeded, but that UI state, URL, and backend/storage state updated as expected.
4. **Cross-browser differences**: Check WebKit/Firefox behavior (e.g., native validation tooltips, focus/blur events, cookie/localStorage timing).
5. **Test data isolation**: Ensure repeated runs or parallel workers do not collide on shared DB state.

### Step 6: Defect Reporting & Version Control
- Distinguish **test script bugs** (fix in `.spec.ts`) from **genuine SUT defects** (document in `docs/bug_report.md` with steps to reproduce, expected vs. actual, and screenshot evidence).
- Maintain granular, meaningful Git commits touching `.spec.ts` files (at least 8 commits across feature creation, review fixes, cross-browser adjustments, and edge-case additions).
