# HW04 – Báo Cáo Kiểm Thử Tự Động Web Với AI (Automation Testing)

## 1. Thông Tin Chung
- **Môn học:** Kiểm thử phần mềm (CS423 / CSC13003 – FIT@HCMUS)
- **Bài tập:** HW04 – Automation Testing (Chiến lược AI-First kết hợp Human Review)
- **Sinh viên thực hiện:** Lê Chí Hoàng Long
- **MSSV:** `23120294`
- **Hệ thống được kiểm thử (SUT):** EShop (`eshop-sut` — Web Storefront React/Vite cổng `5173`, Web Admin React/Vite cổng `5174`, Backend Node.js/Express + SQLite cổng `3000`)
- **Công cụ tự động hóa:** Playwright v1.61.1 (TypeScript) trên 3 trình duyệt: Chromium, Firefox, WebKit
- **Định danh báo cáo HTML:** Cấu hình trong `playwright.config.ts` hiển thị `Run by: 23120294 | Timestamp: <ISO-8601>`
- **Repository GitHub công khai:** [https://github.com/LCHLong/23120294_HW04_AI_Automation](https://github.com/LCHLong/23120294_HW04_AI_Automation)

---

## 2. Cơ Sở Lựa Chọn Chức Năng (Feature Selection Rationale)
Theo yêu cầu của bài tập HW04, bộ kiểm thử tập trung vào 3 chức năng web thuộc 3 nhóm (Pool A, Pool B, Pool C; không dùng Pool D mobile):

| Pool | Mã chức năng | Tên chức năng | Lý do lựa chọn tự động hóa |
|---|---|---|---|
| **Pool A** (Xác thực, Danh mục & Sản phẩm) | **FR-01** | Đăng ký tài khoản (Account Registration) | Luồng khởi tạo tài khoản có nhiều ràng buộc đầu vào (định dạng email, độ mạnh mật khẩu, khớp mật khẩu xác nhận, kiểm tra email trùng lặp) và tương tác trực tiếp với CSDL người dùng. |
| **Pool B** (Giỏ hàng & Thanh toán) | **FR-09** | Mã giảm giá (Discount Coupons) | Nghiệp vụ tính giá cốt lõi trong thương mại điện tử: áp dụng mã hợp lệ, mã hết hạn, giá trị đơn tối thiểu, giới hạn lượt dùng mỗi người dùng và công thức tính giảm giá theo phần trăm/số tiền cố định. |
| **Pool C** (Quản trị Web Admin) | **FR-12** | Kiểm soát truy cập (Access Control) | Ranh giới bảo mật quan trọng: kiểm tra chuyển hướng khi chưa đăng nhập, ngăn tài khoản người dùng thường truy cập giao diện/API quản trị, và xác thực phiên/token của Admin. |

*(Lưu ý: Do phân chia trong nhóm theo yêu cầu môn học, ba chức năng trên được tự khai báo và thực hiện cho HW04 từ các Pool A–C.)*

---

## 3. Kiến Trúc Tự Động Hóa & Thiết Kế Data-Driven

### 3.1 Cấu trúc thư mục dự án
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

### 3.2 Các nguyên tắc thiết kế chính
1. **Tách biệt dữ liệu kiểm thử (Data-Driven):** Toàn bộ 42 test case (14 ca/chức năng) được lưu trong các tệp JSON riêng biệt (`data/fr01-register.json`, `data/fr09-coupons.json`, `data/fr12-access-control.json`). Tuyệt đối không hardcode mảng dữ liệu kiểm thử trong các tệp `.spec.ts`.
2. **Đa dạng mẫu kiểm tra (Assertion Patterns >= 6 mỗi chức năng):**
   - **FR-01 (`fr01-register.spec.ts`):** `toBeVisible()`, `toContainText()`, `toHaveURL()`, `toHaveAttribute()`, `toHaveValue()`, cùng kiểm tra API/DOM (`toBe()`, `toBeGreaterThanOrEqual()`, `not.toBeNull()`).
   - **FR-09 (`fr09-coupons.spec.ts`):** `toBeVisible()`/`not.toBeVisible()`, `toContainText()`, `toHaveValue()`, `toBeDisabled()`/`toBeEnabled()`, `toHaveURL()`, và kiểm tra HTTP status / regex (`toBe()`, `toMatch()`).
   - **FR-12 (`fr12-access-control.spec.ts`):** `toBeVisible()`, `toHaveCount()`, `toHaveValue()`, `toContainText()`, `toHaveURL()`, `expect.poll()` cho hộp thoại `alert()`, cùng kiểm tra HTTP status và `localStorage` (`toBe()`, `toBeNull()`, `toBeTruthy()`).
3. **Thực thi đa trình duyệt (Multi-Browser Matrix):** `playwright.config.ts` cấu hình 3 project: `chromium`, `firefox`, `webkit` (tổng cộng 9 lượt chạy feature × browser).
4. **Cấu hình mạng & proxy cho Firefox:** Đã cấu hình `NO_PROXY=localhost,127.0.0.1` và `firefoxUserPrefs` (`network.security.ports.banned.override: '3000,5173,5174'`, `network.proxy.type: 0`) để Firefox truy cập ổn định vào các cổng local của SUT.

---

## 4. Kết Quả Thực Thi Đa Trình Duyệt (126 Lượt Chạy)

| Chức năng | Số Test Case | Chromium (Pass / Fail) | Firefox (Pass / Fail) | WebKit (Pass / Fail) | Tổng số lượt chạy |
|---|---|---|---|---|---|
| **FR-01:** Đăng ký tài khoản (`fr01-register.spec.ts`) | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 browser runs (42 ca) |
| **FR-09:** Mã giảm giá (`fr09-coupons.spec.ts`) | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 browser runs (42 ca) |
| **FR-12:** Kiểm soát truy cập (`fr12-access-control.spec.ts`) | 14 | 12 / 2 | 12 / 2 | 12 / 2 | 3 browser runs (42 ca) |
| **Tổng cộng** | **42** | **34 / 8** | **34 / 8** | **34 / 8** | **9 browser runs (126 lượt chạy)** |

- **Tổng kết:** **102 Pass / 24 Fail / 0 Skipped**.
- Toàn bộ **24 ca Fail** (8 ca trên mỗi trình duyệt, đồng nhất 100% giữa Chromium, Firefox và WebKit) đều là **lỗi thực sự của SUT (Genuine SUT Bugs)**, không có lỗi script hay test chập chờn (flaky).

---

## 5. Đánh Giá Của Con Người & Phân Tích Lỗ Hổng AI (Human Review & Gap Analysis)

### 5.1 Các lỗi trong script do AI sinh ra và cách con người sửa
1. **FR-01 (`fr01-register.spec.ts`):**
   - *Lỗi Strict-Mode locator (`TC03`):* AI dùng `getByRole('link', { name: 'Đăng nhập' })`, bị trùng 2 phần tử ở thanh điều hướng `<header>` và phần `<main>`. Đã sửa bằng cách giới hạn phạm vi: `page.getByRole('main').getByRole('link', { name: 'Đăng nhập' })`.
   - *Thiếu thuộc tính `htmlFor` / `id`:* AI giả định có thể dùng `getByLabel()`, nhưng mã nguồn `Register.jsx` không gắn `htmlFor` cho `<label>` và thiếu `id`/`name` cho `<input>`. Đã sửa sang selector bền vững `form div:has(> label:text-is("...")) input`.
   - *Xung đột email khi chạy đa trình duyệt:* AI dùng email tĩnh khiến lượt chạy ở trình duyệt sau bị trùng dữ liệu. Đã bổ sung cơ chế sinh email động theo trình duyệt dựa trên `emailPrefix` trong `fr01-register.json`.
2. **FR-09 (`fr09-coupons.spec.ts`):**
   - *Sai mã HTTP & mất trạng thái `AuthContext` (`TC14`):* AI giả định `/api/register` trả về `201` (thực tế `server.js` trả `200`) và dùng `page.goto('/')` làm race condition mất phiên đăng nhập. Đã sửa thành `expect(regRes.status()).toBe(200)` và điều hướng SPA qua nút `"Quay lại trang chủ"`.
   - *Chờ cứng dễ lỗi (Flaky Wait):* AI dùng `page.waitForTimeout(200)` trước khi chụp ảnh lỗi. Đã thay bằng chờ xác định `await expect(successBox.or(errorMsg)).toBeVisible()`.
   - *Khác biệt định dạng tiền tệ giữa trình duyệt:* `toLocaleString()` hiển thị dấu `.` hoặc `,` tùy engine. Đã sửa regex dùng `[.,]` (ví dụ `950[.,]000`).
3. **FR-12 (`fr12-access-control.spec.ts`):**
   - *Sai loại input & nhãn nút bấm (`TC-FR12-11`):* AI suy đoán trang `/login` dùng `input[type="email"]` và nút `"Đăng nhập"`, gây timeout. Khi đọc `eshop-sut/frontend-web/src/pages/Login.jsx`, thực tế cả 2 ô đều có `type="text"` (`Username` / `Mật khẩu`) và nút bấm là `"Sign In"`. Đã sửa lại hàm `web_user_login` theo đúng DOM thực tế.
   - *Khóa nhầm tài khoản Admin dùng chung (`TC-FR12-05`):* AI dùng `admin@eshop.com` cho test đăng nhập sai mật khẩu, kích hoạt cơ chế khóa tài khoản của `server.js` (`login_attempts += 2`, khóa từ `>= 3`) làm hỏng các test sau. Đã đổi sang `nonexistent_admin@eshop.com`.
   - *Chuẩn hóa kỳ vọng bảo vệ `/profile` (`TC-FR12-14`):* Khẳng định đúng hành vi an toàn của SUT khi chưa đăng nhập (hiển thị `"Vui lòng đăng nhập"`, ẩn nội dung hồ sơ/đơn hàng và giữ `token === null`).

### 5.2 Vì sao AI bỏ sót các vấn đề trên?
- **Thiếu ngữ cảnh mã nguồn thực tế:** Khi không đọc trước JSX và route Express, mô hình AI thường suy đoán selector và mã HTTP theo thói quen phổ biến thay vì cấu trúc thực của `eshop-sut`.
- **Điểm mù về trạng thái dùng chung (Stateful Dependencies):** AI thường coi mỗi test case độc lập hoàn toàn, bỏ qua tác động dây chuyền của bộ đếm khóa tài khoản hoặc dữ liệu trùng lặp trong SQLite khi chạy lặp lại qua 3 trình duyệt.
- **Giả định trình duyệt đơn:** Các khác biệt về định dạng số `toLocaleString()`, proxy/cổng bị chặn trên Firefox và validation HTML5 thường chỉ lộ ra khi chạy thực tế trên cả 3 engine.

---

## 6. Lỗi Thực Tế Phát Hiện & Các Ca Không Tự Động Hóa
- Toàn bộ lỗi thực tế của SUT được ghi nhận chi tiết theo góc nhìn kiểm thử hộp đen (black-box) kèm 14 ảnh chụp màn hình trong [bug_report.md](file:///Users/macbookpro/Documents/Nam_4/2_HK1/1_KiemThu/Homework/HW07/hw04-automation/docs/bug_report.md) và đã được báo cáo đầy đủ trên trang GitHub Issues tại [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (`#11`–`#18`).
- **Các test case không tự động hóa:** Không có — 42/42 test case đã được tự động hóa hoàn chỉnh và chạy thành công trên cả 3 trình duyệt.
