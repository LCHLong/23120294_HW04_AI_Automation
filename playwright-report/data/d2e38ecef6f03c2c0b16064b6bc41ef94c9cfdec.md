# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr12-access-control.spec.ts >> FR-12: Access Control & Role-Based Authorization (Data-Driven) >> TC-FR12-13: [BUG-FR12-02] Injecting regular user JWT into adminToken should not grant Admin UI access
- Location: tests/fr12-access-control.spec.ts:74:9

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Admin Login' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Admin Login' })

```

```yaml
- heading "EShop Admin" [level=1]
- list:
  - listitem: Dashboard
  - listitem: Danh mục
  - listitem: Sản phẩm
  - listitem: Mã Giảm Giá
  - listitem: Đơn hàng
  - listitem: Người dùng
  - listitem: Đăng xuất
- heading "Dashboard" [level=2]
- heading "Tổng doanh thu (Delivered)" [level=3]
- paragraph: 0 ₫
- heading "Tổng số đơn hàng" [level=3]
- paragraph: "2"
```

# Test source

```ts
  136 |         }
  137 | 
  138 |         case 'admin_logout': {
  139 |           const account = testData.accounts[tc.accountKey!];
  140 |           await loginAdminUI(page, account.email, account.password);
  141 |           await expect(page.getByRole('heading', { name: 'EShop Admin' })).toBeVisible();
  142 | 
  143 |           await page.locator('ul li', { hasText: tc.logoutLabel! }).click();
  144 |           await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
  145 |           const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
  146 |           expect(storedToken).toBeNull();
  147 |           break;
  148 |         }
  149 | 
  150 |         case 'tampered_admin_token_ui': {
  151 |           await page.goto(testData.urls.admin);
  152 |           await page.evaluate((tok) => {
  153 |             localStorage.setItem('adminToken', tok);
  154 |           }, tc.tamperedToken!);
  155 | 
  156 |           await page.reload();
  157 |           await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
  158 |           await expect(page.getByRole('heading', { name: 'EShop Admin' })).toHaveCount(0);
  159 |           const storedToken = await page.evaluate(() => localStorage.getItem('adminToken'));
  160 |           expect(storedToken).toBeNull();
  161 |           break;
  162 |         }
  163 | 
  164 |         case 'unauthenticated_api_401': {
  165 |           for (const ep of tc.endpoints!) {
  166 |             const url = `${testData.urls.api}${ep.path}`;
  167 |             const response = ep.method === 'POST'
  168 |               ? await request.post(url, { data: ep.data })
  169 |               : await request.get(url);
  170 |             expect(response.status()).toBe(ep.expectedStatus);
  171 |           }
  172 |           break;
  173 |         }
  174 | 
  175 |         case 'malformed_bearer_api_403': {
  176 |           const response = await request.get(`${testData.urls.api}${tc.endpoint}`, {
  177 |             headers: { Authorization: `Bearer ${tc.tamperedToken}` },
  178 |           });
  179 |           expect(response.status()).toBe(tc.expectedStatus);
  180 |           break;
  181 |         }
  182 | 
  183 |         case 'web_user_login': {
  184 |           const account = testData.accounts[tc.accountKey!];
  185 |           await page.goto(`${testData.urls.web}/login`);
  186 |           const emailInput = page.locator('form div').filter({ hasText: 'Username' }).locator('input');
  187 |           const passwordInput = page.locator('form div').filter({ hasText: 'Mật khẩu' }).locator('input');
  188 |           await emailInput.fill(account.email);
  189 |           await expect(emailInput).toHaveValue(account.email);
  190 |           await passwordInput.fill(account.password);
  191 |           await expect(passwordInput).toHaveValue(account.password);
  192 |           await page.getByRole('button', { name: 'Sign In' }).click();
  193 | 
  194 |           await expect(page).toHaveURL(`${testData.urls.web}/`);
  195 |           await expect(page.locator('header')).toContainText(tc.expectedGreeting!);
  196 |           await expect(page.getByRole('button', { name: tc.logoutButtonText })).toBeVisible();
  197 |           break;
  198 |         }
  199 | 
  200 |         case 'rbac_regular_user_admin_api': {
  201 |           const account = testData.accounts[tc.accountKey!];
  202 |           const loginRes = await request.post(`${testData.urls.api}/login`, {
  203 |             data: { email: account.email, password: account.password },
  204 |           });
  205 |           expect(loginRes.status()).toBe(200);
  206 |           const loginBody = await loginRes.json();
  207 | 
  208 |           const adminRes = await request.get(`${testData.urls.api}${tc.endpoint}`, {
  209 |             headers: { Authorization: `Bearer ${loginBody.token}` },
  210 |           });
  211 |           expect(adminRes.status()).toBe(tc.expectedStatus);
  212 |           break;
  213 |         }
  214 | 
  215 |         case 'rbac_regular_user_token_in_admin_ui': {
  216 |           const account = testData.accounts[tc.accountKey!];
  217 |           const loginRes = await request.post(`${testData.urls.api}/login`, {
  218 |             data: { email: account.email, password: account.password },
  219 |           });
  220 |           expect(loginRes.status()).toBe(200);
  221 |           const { token } = await loginRes.json();
  222 | 
  223 |           await page.goto(testData.urls.admin);
  224 |           await page.evaluate((tok) => {
  225 |             localStorage.setItem('adminToken', tok);
  226 |           }, token);
  227 |           await page.reload();
  228 |           await page.waitForLoadState('networkidle');
  229 | 
  230 |           if (tc.screenshotPath) {
  231 |             const fullPath = path.resolve(__dirname, '..', tc.screenshotPath);
  232 |             fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  233 |             await page.screenshot({ path: fullPath, fullPage: true });
  234 |           }
  235 | 
> 236 |           await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
      |                                                                                 ^ Error: expect(locator).toBeVisible() failed
  237 |           break;
  238 |         }
  239 | 
  240 |         case 'unauthenticated_web_profile_guard': {
  241 |           await page.goto(`${testData.urls.web}${tc.route}`);
  242 |           await page.waitForLoadState('networkidle');
  243 | 
  244 |           if (tc.screenshotPath) {
  245 |             const fullPath = path.resolve(__dirname, '..', tc.screenshotPath);
  246 |             fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  247 |             await page.screenshot({ path: fullPath, fullPage: true });
  248 |           }
  249 | 
  250 |           await expect(page).toHaveURL(new RegExp(tc.expectedUrlPattern!));
  251 |           break;
  252 |         }
  253 | 
  254 |         default:
  255 |           throw new Error(`Unknown scenario: ${tc.scenario}`);
  256 |       }
  257 |     });
  258 |   }
  259 | });
  260 | 
```