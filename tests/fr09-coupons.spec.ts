import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';

interface CouponTestCase {
  id: string;
  category: 'positive' | 'negative' | 'edge';
  description: string;
  orderTotal: number;
  updatedOrderTotal?: number;
  couponCode: string;
  action: 'apply' | 'check_disabled' | 'apply_then_edit_total' | 'checkout_then_reapply';
  expectedStatus?: number;
  expectedOutcome: 'success' | 'error' | 'disabled' | 'reset';
  expectedMessageContains?: string;
  expectedDiscountPattern?: string;
  expectedFinalPattern?: string;
  expectedErrorContains?: string;
  expectedUpdatedTotalPattern?: string;
  isKnownSutBug?: boolean;
  bugId?: string;
}

const dataPath = path.resolve(__dirname, '../data/fr09-coupons.json');
const testCases: CouponTestCase[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
const bugScreenshotDir = path.resolve(__dirname, '../screenshots/bugs');
const API_BASE = process.env.API_BASE || 'http://localhost:3000';
const DEFAULT_TEST_EMAIL = process.env.COUPON_TEST_EMAIL || 'test@eshop.com';
const DEFAULT_TEST_PASSWORD = process.env.COUPON_TEST_PASSWORD || 'Test1234!';

async function loginViaUI(page: Page, email: string, password: string) {
  await page.goto('/login');
  const form = page.locator('form');
  await form.locator('div').filter({ hasText: 'Username' }).locator('input').fill(email);
  await form.locator('div').filter({ hasText: 'Mật khẩu' }).locator('input').fill(password);
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/'),
    page.getByRole('button', { name: 'Sign In' }).click(),
  ]);
}

async function addProductAndGoToCheckout(page: Page) {
  const firstAddBtn = page.getByRole('button', { name: 'Thêm vào giỏ' }).first();
  await expect(firstAddBtn).toBeVisible();
  await firstAddBtn.click();

  await page.locator('header a[href="/cart"]').click();
  await expect(page).toHaveURL(/\/cart$/);

  const checkoutBtn = page.getByRole('button', { name: 'Tiến hành thanh toán' });
  await expect(checkoutBtn).toBeVisible();
  await checkoutBtn.click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByRole('heading', { name: 'Xác Nhận Đơn Hàng' })).toBeVisible();
}

test.describe('FR-09: Discount Coupons (Data-Driven)', () => {
  test.beforeAll(() => {
    fs.mkdirSync(bugScreenshotDir, { recursive: true });
  });

  for (const tc of testCases) {
    test(`${tc.id}: ${tc.description}`, async ({ page, request }, testInfo) => {
      let email = DEFAULT_TEST_EMAIL;
      const password = DEFAULT_TEST_PASSWORD;

      if (tc.action === 'checkout_then_reapply') {
        const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
        email = `coupon_user_${uniqueSuffix}@eshop.com`;
        const regRes = await request.post(`${API_BASE}/api/register`, {
          data: { name: 'Coupon Tester', email, password },
        });
        expect(regRes.status()).toBe(200);
      }

      await loginViaUI(page, email, password);
      await addProductAndGoToCheckout(page);

      const totalInput = page.locator('input[type="number"]');
      const couponInput = page.getByPlaceholder('Nhập mã giảm giá...');
      const applyBtn = page.getByRole('button', { name: 'Áp dụng' });
      const errorMsg = page.locator('p.text-red-600');
      const successBox = page.locator('div.text-green-700');
      const grandTotal = page.locator('span.font-bold.text-xl');

      await totalInput.fill(String(tc.orderTotal));
      await expect(totalInput).toHaveValue(String(tc.orderTotal));

      await couponInput.fill(tc.couponCode);
      await expect(couponInput).toHaveValue(tc.couponCode);

      if (tc.action === 'check_disabled') {
        await expect(applyBtn).toBeDisabled();
        return;
      }

      await expect(applyBtn).toBeEnabled();

      if (tc.action === 'apply_then_edit_total') {
        const [applyRes] = await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/apply-coupon')),
          applyBtn.click(),
        ]);
        expect(applyRes.status()).toBe(tc.expectedStatus);
        await expect(successBox).toBeVisible();

        await totalInput.fill(String(tc.updatedOrderTotal));
        await expect(totalInput).toHaveValue(String(tc.updatedOrderTotal));
        await expect(successBox).not.toBeVisible();
        await expect(errorMsg).not.toBeVisible();
        await expect(grandTotal).toContainText(new RegExp(tc.expectedUpdatedTotalPattern!));
        return;
      }

      if (tc.action === 'checkout_then_reapply') {
        // First apply & complete checkout
        const [firstApplyRes] = await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/apply-coupon')),
          applyBtn.click(),
        ]);
        expect(firstApplyRes.status()).toBe(200);
        await expect(successBox).toBeVisible();

        const confirmBtn = page.getByRole('button', { name: 'Xác Nhận Thanh Toán' });
        const [usageRes] = await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/coupon-usage')),
          confirmBtn.click(),
        ]);
        expect(usageRes.status()).toBe(200);
        await expect(page.getByRole('heading', { name: 'Thanh toán thành công!' })).toBeVisible();

        // Navigate back via SPA ("Quay lại trang chủ") so AuthContext user remains loaded
        await page.getByRole('button', { name: 'Quay lại trang chủ' }).click();
        await expect(page).toHaveURL((url) => url.pathname === '/');
        await addProductAndGoToCheckout(page);
        await totalInput.fill(String(tc.orderTotal));
        await couponInput.fill(tc.couponCode);

        const [secondApplyRes] = await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/apply-coupon')),
          applyBtn.click(),
        ]);
        expect(secondApplyRes.status()).toBe(tc.expectedStatus);
        await expect(errorMsg).toBeVisible();
        await expect(errorMsg).toContainText(tc.expectedErrorContains!);
        return;
      }

      // Standard 'apply' action
      const [applyRes] = await Promise.all([
        page.waitForResponse((res) => res.url().includes('/api/apply-coupon')),
        applyBtn.click(),
      ]);

      if (tc.isKnownSutBug) {
        // Wait deterministically for UI feedback (success or error) before capturing bug evidence
        await expect(successBox.or(errorMsg)).toBeVisible();
        const screenshotName = `fr09-${tc.bugId || tc.id}-${testInfo.project.name}.png`;
        await page.screenshot({
          path: path.join(bugScreenshotDir, screenshotName),
          fullPage: true,
        });
      }

      expect(applyRes.status()).toBe(tc.expectedStatus);

      if (tc.expectedOutcome === 'success') {
        await expect(successBox).toBeVisible();
        await expect(successBox).toContainText(tc.expectedMessageContains!);
        const savingsText = await successBox.locator('strong').nth(0).innerText();
        const finalText = await successBox.locator('strong').nth(1).innerText();
        expect(savingsText).toMatch(new RegExp(tc.expectedDiscountPattern!));
        expect(finalText).toMatch(new RegExp(tc.expectedFinalPattern!));
        await expect(grandTotal).toContainText(new RegExp(tc.expectedFinalPattern!));
      } else if (tc.expectedOutcome === 'error') {
        await expect(errorMsg).toBeVisible();
        await expect(errorMsg).toContainText(tc.expectedErrorContains!);
        await expect(successBox).not.toBeVisible();
      }
    });
  }
});
