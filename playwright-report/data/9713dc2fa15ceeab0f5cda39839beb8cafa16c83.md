# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr01-register.spec.ts >> FR-01: Account Registration (Data-Driven) >> TC11: Strong password with special character (!) should be accepted per UI specification [SUT BUG]
- Location: tests/fr01-register.spec.ts:39:9

# Error details

```
Error: Expected POST /api/register to be sent

expect(received).not.toBeNull()

Received: null
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "EShop" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=e6]:
      - link "Giỏ hàng" [ref=e7] [cursor=pointer]:
        - /url: /cart
      - link "Đăng nhập" [ref=e8] [cursor=pointer]:
        - /url: /login
      - link "Đăng ký" [ref=e9] [cursor=pointer]:
        - /url: /register
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Đăng Ký Tài Khoản" [level=2] [ref=e12]
      - generic [ref=e13]: Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT.
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: Họ Tên
          - textbox [ref=e17]: Special Char User
        - generic [ref=e18]:
          - generic [ref=e19]: Email
          - textbox [ref=e20]: fr01_tc11_firefox_1797002243799_22479@eshop.com
        - generic [ref=e21]:
          - generic [ref=e22]: Mật khẩu
          - textbox [ref=e23]: Test1234!
          - paragraph [ref=e24]: "Yêu cầu: Tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt."
        - button "Đăng Ký" [active] [ref=e25] [cursor=pointer]
        - generic [ref=e26]:
          - text: Đã có tài khoản?
          - link "Đăng nhập" [ref=e27] [cursor=pointer]:
            - /url: /login
  - contentinfo [ref=e28]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  15  |   expectedUrl?: string;
  16  |   expectedStatus?: number;
  17  |   expectedGreeting?: string;
  18  |   expectedHeading?: string;
  19  |   expectedHint?: string;
  20  |   expectedError?: string;
  21  |   requiredFieldIndex?: number;
  22  |   bugScreenshot?: string;
  23  | }
  24  | 
  25  | const dataPath = path.resolve(__dirname, '../data/fr01-register.json');
  26  | const testCases: RegisterTestCase[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  27  | 
  28  | function resolveEmail(tc: RegisterTestCase, browserName: string): string {
  29  |   if (tc.email !== undefined) return tc.email;
  30  |   if (tc.emailPrefix) {
  31  |     const unique = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  32  |     return `${tc.emailPrefix}_${browserName}_${unique}@eshop.com`;
  33  |   }
  34  |   return '';
  35  | }
  36  | 
  37  | test.describe('FR-01: Account Registration (Data-Driven)', () => {
  38  |   for (const tc of testCases) {
  39  |     test(`${tc.id}: ${tc.title}`, async ({ page, browserName }) => {
  40  |       await page.goto('/register');
  41  | 
  42  |       const nameInput = page.locator('form div:has(> label:text-is("Họ Tên")) input');
  43  |       const emailInput = page.locator('form div:has(> label:text-is("Email")) input');
  44  |       const passwordInput = page.locator('form div:has(> label:text-is("Mật khẩu")) input');
  45  |       const submitButton = page.getByRole('button', { name: 'Đăng Ký' });
  46  |       const errorBanner = page.locator('div.bg-red-100.text-red-700');
  47  | 
  48  |       if (tc.action === 'ui_check') {
  49  |         await expect(page.getByRole('heading', { name: tc.expectedHeading })).toBeVisible();
  50  |         await expect(page.locator('form p')).toContainText(tc.expectedHint!);
  51  |         await expect(passwordInput).toHaveAttribute('type', 'password');
  52  |         await expect(nameInput).toHaveAttribute('required', '');
  53  |         await expect(emailInput).toHaveAttribute('required', '');
  54  |         await page.getByRole('main').getByRole('link', { name: 'Đăng nhập' }).click();
  55  |         await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  56  |         return;
  57  |       }
  58  | 
  59  |       const email = resolveEmail(tc, browserName);
  60  | 
  61  |       await nameInput.fill(tc.name);
  62  |       await emailInput.fill(email);
  63  |       await passwordInput.fill(tc.password);
  64  | 
  65  |       await expect(nameInput).toHaveValue(tc.name);
  66  |       await expect(emailInput).toHaveValue(email);
  67  |       await expect(passwordInput).toHaveValue(tc.password);
  68  | 
  69  |       if (tc.expectedOutcome === 'html5_blocked') {
  70  |         await submitButton.click();
  71  |         const inputs = [nameInput, emailInput, passwordInput];
  72  |         const targetInput = inputs[tc.requiredFieldIndex ?? 0];
  73  |         const isMissing = await targetInput.evaluate(
  74  |           (el: HTMLInputElement) => el.validity.valueMissing
  75  |         );
  76  |         expect(isMissing).toBe(true);
  77  |         await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  78  |         return;
  79  |       }
  80  | 
  81  |       if (tc.expectedOutcome === 'client_error') {
  82  |         await submitButton.click();
  83  |         await expect(errorBanner).toBeVisible();
  84  |         await expect(errorBanner).toContainText(tc.expectedError!);
  85  |         await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  86  |         return;
  87  |       }
  88  | 
  89  |       // For TC12 & TC13, capture the filled /register form right before clicking Đăng Ký
  90  |       if (tc.bugScreenshot && tc.expectedOutcome === 'rejected') {
  91  |         const screenshotFullPath = path.resolve(__dirname, '..', tc.bugScreenshot);
  92  |         fs.mkdirSync(path.dirname(screenshotFullPath), { recursive: true });
  93  |         await page.screenshot({ path: screenshotFullPath, fullPage: true });
  94  |       }
  95  | 
  96  |       // Cases that expect network call or navigation
  97  |       const responsePromise = page
  98  |         .waitForResponse(
  99  |           (res) => res.url().includes('/api/register') && res.request().method() === 'POST',
  100 |           { timeout: 5000 }
  101 |         )
  102 |         .catch(() => null);
  103 | 
  104 |       await submitButton.click();
  105 |       const response = await responsePromise;
  106 | 
  107 |       if (tc.bugScreenshot && tc.expectedOutcome !== 'rejected') {
  108 |         const screenshotFullPath = path.resolve(__dirname, '..', tc.bugScreenshot);
  109 |         fs.mkdirSync(path.dirname(screenshotFullPath), { recursive: true });
  110 |         await errorBanner.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {});
  111 |         await page.screenshot({ path: screenshotFullPath, fullPage: true });
  112 |       }
  113 | 
  114 |       if (tc.expectedOutcome === 'success') {
> 115 |         expect(response, 'Expected POST /api/register to be sent').not.toBeNull();
      |                                                                        ^ Error: Expected POST /api/register to be sent
  116 |         expect(response!.status()).toBe(tc.expectedStatus ?? 200);
  117 | 
  118 |         if (tc.action === 'register_and_login') {
  119 |           await expect(page).toHaveURL(/\/login$/);
  120 |           const loginEmailInput = page.locator('form div:has(> label:text-is("Username")) input');
  121 |           const loginPassInput = page.locator('form div:has(> label:text-is("Mật khẩu")) input');
  122 |           await loginEmailInput.fill(email);
  123 |           await loginPassInput.fill(tc.password);
  124 |           await page.getByRole('button', { name: 'Sign In' }).click();
  125 |           await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  126 |           await expect(page.locator('header')).toContainText(tc.expectedGreeting!);
  127 |         } else {
  128 |           await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  129 |         }
  130 |       } else if (tc.expectedOutcome === 'rejected') {
  131 |         // Expected to stay on /register and either block client-side or return 4xx
  132 |         if (response) {
  133 |           expect(response.status()).toBeGreaterThanOrEqual(400);
  134 |         }
  135 |         await expect(page).toHaveURL(new RegExp(`${tc.expectedUrl}$`));
  136 |       }
  137 |     });
  138 |   }
  139 | });
  140 | 
```