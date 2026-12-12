import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

interface AccountInfo {
  email: string;
  password: string;
  expectedName?: string;
  role?: string;
}

interface TabCheck {
  navLabel: string;
  expectedHeading: string;
}

interface EndpointCheck {
  method: 'GET' | 'POST';
  path: string;
  data?: Record<string, unknown>;
  expectedStatus: number;
}

interface TestCaseData {
  id: string;
  title: string;
  type: 'positive' | 'negative' | 'edge';
  scenario: string;
  accountKey?: 'admin' | 'regularUser' | 'invalidAdmin';
  expectedHeading?: string;
  hiddenSidebarText?: string;
  expectedSidebarHeading?: string;
  expectedDashboardHeading?: string;
  tabs?: TabCheck[];
  expectedAlert?: string;
  logoutLabel?: string;
  tamperedToken?: string;
  endpoints?: EndpointCheck[];
  endpoint?: string;
  expectedStatus?: number;
  expectedGreeting?: string;
  logoutButtonText?: string;
  route?: string;
  expectedPrompt?: string;
  hiddenHeadings?: string[];
  screenshotPath?: string;
}

interface Fr12DataFile {
  urls: {
    admin: string;
    web: string;
    api: string;
  };
  accounts: Record<'admin' | 'regularUser' | 'invalidAdmin', AccountInfo>;
  testCases: TestCaseData[];
}

const dataPath = path.resolve(__dirname, '../data/fr12-access-control.json');
const testData: Fr12DataFile = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

/** Logs into the Web Admin portal (port 5174) with email and password. */
async function loginAdminUI(page: Page, email: string, password: string): Promise<void> {
  await page.goto(testData.urls.admin);
  const emailInput = page.getByPlaceholder('Email');
  const passwordInput = page.getByPlaceholder('Password');
  await emailInput.fill(email);
  await expect(emailInput).toHaveValue(email);
  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);
  await page.getByRole('button', { name: 'Login' }).click();
}

/** Logs into the Web Storefront portal (port 5173) using its Username/Mật khẩu form. */
async function loginWebUserUI(page: Page, email: string, password: string): Promise<void> {
  await page.goto(`${testData.urls.web}/login`);
  const emailInput = page.locator('form div').filter({ hasText: 'Username' }).locator('input');
  const passwordInput = page.locator('form div').filter({ hasText: 'Mật khẩu' }).locator('input');
  await emailInput.fill(email);
  await expect(emailInput).toHaveValue(email);
  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
}

test.describe('FR-12: Access Control & Role-Based Authorization (Data-Driven)', () => {
  for (const tc of testData.testCases) {
    test(`${tc.id}: ${tc.title}`, async ({ page, request }) => {
      switch (tc.scenario) {
        case 'unauthenticated_admin_ui': {
          await page.goto(testData.urls.admin);
          await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
          await expect(page.getByPlaceholder('Email')).toBeVisible();
          await expect(page.getByPlaceholder('Password')).toBeVisible();
          await expect(page.getByRole('heading', { name: tc.hiddenSidebarText })).toHaveCount(0);
          const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
          expect(storedToken).toBeNull();
          break;
        }

        case 'admin_login_success': {
          const account = testData.accounts[tc.accountKey!];
          await loginAdminUI(page, account.email, account.password);
          await expect(page.getByRole('heading', { name: tc.expectedSidebarHeading })).toBeVisible();
          await expect(page.getByRole('heading', { name: tc.expectedDashboardHeading })).toBeVisible();
          await expect(page.locator('aside, div').filter({ hasText: 'Tổng doanh thu (Delivered)' }).first()).toBeVisible();
          const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
          expect(storedToken).toBeTruthy();
          break;
        }

        case 'admin_protected_tabs': {
          const account = testData.accounts[tc.accountKey!];
          await loginAdminUI(page, account.email, account.password);
          await expect(page.getByRole('heading', { name: 'EShop Admin' })).toBeVisible();

          for (const tab of tc.tabs!) {
            await page.locator('ul li', { hasText: tab.navLabel }).click();
            await expect(page.getByRole('heading', { name: tab.expectedHeading })).toBeVisible();
          }
          break;
        }

        case 'regular_user_admin_login_blocked':
        case 'invalid_admin_credentials': {
          const account = testData.accounts[tc.accountKey!];
          let dialogMessage = '';
          page.once('dialog', async (dialog) => {
            dialogMessage = dialog.message();
            await dialog.accept();
          });

          await loginAdminUI(page, account.email, account.password);
          await expect.poll(() => dialogMessage, { timeout: 5000 }).toContain(tc.expectedAlert!);
          await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
          const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
          expect(storedToken).toBeNull();
          break;
        }

        case 'admin_session_persistence': {
          const account = testData.accounts[tc.accountKey!];
          await loginAdminUI(page, account.email, account.password);
          await expect(page.getByRole('heading', { name: tc.expectedSidebarHeading })).toBeVisible();

          await page.reload();
          await expect(page.getByRole('heading', { name: tc.expectedSidebarHeading })).toBeVisible();
          await expect(page.getByRole('heading', { name: tc.expectedDashboardHeading })).toBeVisible();
          break;
        }

        case 'admin_logout': {
          const account = testData.accounts[tc.accountKey!];
          await loginAdminUI(page, account.email, account.password);
          await expect(page.getByRole('heading', { name: 'EShop Admin' })).toBeVisible();

          await page.locator('ul li', { hasText: tc.logoutLabel! }).click();
          await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
          const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
          expect(storedToken).toBeNull();
          break;
        }

        case 'tampered_admin_token_ui': {
          await page.goto(testData.urls.admin);
          await page.evaluate((tok) => {
            localStorage.setItem('adminToken', tok);
          }, tc.tamperedToken!);

          await page.reload();
          await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
          await expect(page.getByRole('heading', { name: 'EShop Admin' })).toHaveCount(0);
          const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
          expect(storedToken).toBeNull();
          break;
        }

        case 'unauthenticated_api_401': {
          for (const ep of tc.endpoints!) {
            const url = `${testData.urls.api}${ep.path}`;
            const response = ep.method === 'POST'
              ? await request.post(url, { data: ep.data })
              : await request.get(url);
            expect(response.status()).toBe(ep.expectedStatus);
          }
          break;
        }

        case 'malformed_bearer_api_403': {
          const response = await request.get(`${testData.urls.api}${tc.endpoint}`, {
            headers: { Authorization: `Bearer ${tc.tamperedToken}` },
          });
          expect(response.status()).toBe(tc.expectedStatus);
          break;
        }

        case 'web_user_login': {
          const account = testData.accounts[tc.accountKey!];
          await loginWebUserUI(page, account.email, account.password);

          await expect(page).toHaveURL(`${testData.urls.web}/`);
          await expect(page.locator('header')).toContainText(tc.expectedGreeting!);
          await expect(page.getByRole('button', { name: tc.logoutButtonText })).toBeVisible();
          break;
        }

        case 'rbac_regular_user_admin_api': {
          const account = testData.accounts[tc.accountKey!];
          const loginRes = await request.post(`${testData.urls.api}/login`, {
            data: { email: account.email, password: account.password },
          });
          expect(loginRes.status()).toBe(200);
          const loginBody = await loginRes.json();

          const adminRes = await request.get(`${testData.urls.api}${tc.endpoint}`, {
            headers: { Authorization: `Bearer ${loginBody.token}` },
          });
          expect(adminRes.status()).toBe(tc.expectedStatus);
          break;
        }

        case 'rbac_regular_user_token_in_admin_ui': {
          const account = testData.accounts[tc.accountKey!];
          const loginRes = await request.post(`${testData.urls.api}/login`, {
            data: { email: account.email, password: account.password },
          });
          expect(loginRes.status()).toBe(200);
          const { token } = await loginRes.json();

          await page.goto(testData.urls.admin);
          await page.evaluate((tok) => {
            localStorage.setItem('adminToken', tok);
          }, token);
          await page.reload();
          await page.waitForLoadState('networkidle');

          if (tc.screenshotPath) {
            const fullPath = path.resolve(__dirname, '..', tc.screenshotPath);
            fs.mkdirSync(path.dirname(fullPath), { recursive: true });
            await page.screenshot({ path: fullPath, fullPage: true });
          }

          await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
          break;
        }

        case 'unauthenticated_web_profile_guard': {
          await page.goto(`${testData.urls.web}${tc.route}`);
          await expect(page.getByRole('main')).toContainText(tc.expectedPrompt!);
          for (const heading of tc.hiddenHeadings!) {
            await expect(page.getByRole('heading', { name: heading })).toHaveCount(0);
          }
          const storedToken = await page.evaluate(() => localStorage.getItem('token'));
          expect(storedToken).toBeNull();
          break;
        }

        default:
          throw new Error(`Unknown scenario: ${tc.scenario}`);
      }
    });
  }
});
