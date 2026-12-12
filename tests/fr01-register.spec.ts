import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

interface RegisterTestCase {
  id: string;
  title: string;
  category: string;
  name: string;
  email?: string;
  emailPrefix?: string;
  password: string;
  action: 'register' | 'register_and_login' | 'ui_check';
  expectedOutcome: 'success' | 'html5_blocked' | 'client_error' | 'rejected' | 'ui_verified';
  expectedUrl?: string;
  expectedStatus?: number;
  expectedGreeting?: string;
  expectedHeading?: string;
  expectedHint?: string;
  expectedError?: string;
  requiredFieldIndex?: number;
  bugScreenshot?: string;
}

const dataPath = path.resolve(__dirname, '../data/fr01-register.json');
const testCases: RegisterTestCase[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

/**
 * Resolves a unique per-browser email when `emailPrefix` is provided,
 * preventing SQLite unique-email collisions across Chromium, Firefox, and WebKit.
 */
function resolveEmail(tc: RegisterTestCase, browserName: string): string {
  if (tc.email !== undefined) return tc.email;
  if (tc.emailPrefix) {
    const unique = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    return `${tc.emailPrefix}_${browserName}_${unique}@eshop.com`;
  }
  return '';
}

/** Saves a full-page bug evidence screenshot, creating parent directories if needed. */
async function captureBugScreenshot(page: Page, relativePath: string): Promise<void> {
  const screenshotFullPath = path.resolve(__dirname, '..', relativePath);
  fs.mkdirSync(path.dirname(screenshotFullPath), { recursive: true });
  await page.screenshot({ path: screenshotFullPath, fullPage: true });
}

test.describe('FR-01: Account Registration (Data-Driven)', () => {
  for (const tc of testCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, browserName }) => {
      await page.goto('/register');

      const nameInput = page.locator('form div:has(> label:text-is("Họ Tên")) input');
      const emailInput = page.locator('form div:has(> label:text-is("Email")) input');
      const passwordInput = page.locator('form div:has(> label:text-is("Mật khẩu")) input');
      const submitButton = page.getByRole('button', { name: 'Đăng Ký' });
      const errorBanner = page.locator('div.bg-red-100.text-red-700');

      if (tc.action === 'ui_check') {
        await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
        await expect(page.locator('form p')).toContainText(tc.expectedHint!);
        await expect(passwordInput).toHaveAttribute('type', 'password');
        await expect(nameInput).toHaveAttribute('required', '');
        await expect(emailInput).toHaveAttribute('required', '');
        await page.getByRole('main').getByRole('link', { name: 'Đăng nhập' }).click();
        await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
        return;
      }

      const email = resolveEmail(tc, browserName);

      await nameInput.fill(tc.name);
      await emailInput.fill(email);
      await passwordInput.fill(tc.password);

      await expect(nameInput).toHaveValue(tc.name);
      await expect(emailInput).toHaveValue(email);
      await expect(passwordInput).toHaveValue(tc.password);

      if (tc.expectedOutcome === 'html5_blocked') {
        await submitButton.click();
        const inputs = [nameInput, emailInput, passwordInput];
        const targetInput = inputs[tc.requiredFieldIndex ?? 0];
        const isMissing = await targetInput.evaluate(
          (el: HTMLInputElement) => el.validity.valueMissing
        );
        expect(isMissing).toBe(true);
        await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
        return;
      }

      if (tc.expectedOutcome === 'client_error') {
        await submitButton.click();
        await expect(errorBanner).toBeVisible();
        await expect(errorBanner).toContainText(tc.expectedError!);
        await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
        return;
      }

      // For TC12 & TC13, capture the filled /register form right before clicking Đăng Ký
      if (tc.bugScreenshot && tc.expectedOutcome === 'rejected') {
        await captureBugScreenshot(page, tc.bugScreenshot);
      }

      // Cases that expect network call or navigation
      const responsePromise = page
        .waitForResponse(
          (res) => res.url().includes('/api/register') && res.request().method() === 'POST',
          { timeout: 5000 }
        )
        .catch(() => null);

      await submitButton.click();
      const response = await responsePromise;

      if (tc.bugScreenshot && tc.expectedOutcome !== 'rejected') {
        await errorBanner.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
        await captureBugScreenshot(page, tc.bugScreenshot);
      }

      if (tc.expectedOutcome === 'success') {
        expect(response, 'Expected POST /api/register to be sent').not.toBeNull();
        expect(response!.status()).toBe(tc.expectedStatus ?? 200);

        if (tc.action === 'register_and_login') {
          await expect(page).toHaveURL(/\/login$/);
          const loginEmailInput = page.locator('form div:has(> label:text-is("Username")) input');
          const loginPassInput = page.locator('form div:has(> label:text-is("Mật khẩu")) input');
          await loginEmailInput.fill(email);
          await loginPassInput.fill(tc.password);
          await page.getByRole('button', { name: 'Sign In' }).click();
          await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
          await expect(page.locator('header')).toContainText(tc.expectedGreeting!);
        } else {
          await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
        }
      } else if (tc.expectedOutcome === 'rejected') {
        // Expected to stay on /register and either block client-side or return 4xx
        if (response) {
          expect(response.status()).toBeGreaterThanOrEqual(400);
        }
        await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
      }
    });
  }
});
