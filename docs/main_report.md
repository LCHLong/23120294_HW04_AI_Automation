# HW04 - Automation Testing

**TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN, ĐHQG-HCM**  
**KHOA CÔNG NGHỆ THÔNG TIN**  

**Sinh viên thực hiện:** `23120294` - Lê Chí Hoàng Long  
**TP.HCM - THÁNG 12 NĂM 2026**

---

## MỤC LỤC

1. [Thông Tin Chung & Liên Kết Nộp Bài](#1-thông-tin-chung--liên-kết-nộp-bài)
2. [Các Chức Năng Kiểm Thử (Kế Thừa Từ HW02)](#2-các-chức-năng-kiểm-thử-kế-thừa-từ-hw02)
3. [Kiến Trúc Tự Động Hóa & Thiết Kế Kiểm Thử (Task 1)](#3-kiến-trúc-tự-động-hóa--thiết-kế-kiểm-thử-task-1)
   - [3.1. Cấu trúc thư mục dự án](#31-cấu-trúc-thư-mục-dự-án)
   - [3.2. Thiết kế Data-Driven, Assertion Patterns và đa trình duyệt](#32-thiết-kế-data-driven-assertion-patterns-và-đa-trình-duyệt)
4. [Danh Mục Chi Tiết 42 Test Case Tự Động Hóa](#4-danh-mục-chi-tiết-42-test-case-tự-động-hóa)
   - [4.1. FR-01: Đăng ký tài khoản (14 test case)](#41-fr-01-đăng-ký-tài-khoản-14-test-case)
   - [4.2. FR-09: Mã giảm giá (14 test case)](#42-fr-09-mã-giảm-giá-14-test-case)
   - [4.3. FR-12: Kiểm soát truy cập (14 test case)](#43-fr-12-kiểm-soát-truy-cập-14-test-case)
5. [Kết Quả Thực Thi Đa Trình Duyệt & Báo Cáo HTML](#5-kết-quả-thực-thi-đa-trình-duyệt--báo-cáo-html)
6. [Đánh Giá Của Con Người & Phân Tích Lỗ Hổng AI (Human Review)](#6-đánh-giá-của-con-người--phân-tích-lỗ-hổng-ai-human-review)
   - [6.1. Các lỗi trong script do AI sinh ra và cách con người sửa](#61-các-lỗi-trong-script-do-ai-sinh-ra-và-cách-con-người-sửa)
   - [6.2. Phân tích nguyên nhân AI bỏ sót (Gap Analysis)](#62-phân-tích-nguyên-nhân-ai-bỏ-sót-gap-analysis)
7. [Tổng Hợp 8 Lỗi Thực Tế Của eshop-sut & Các Ca Không Tự Động Hóa](#7-tổng-hợp-8-lỗi-thực-tế-của-eshop-sut--các-ca-không-tự-động-hóa)
8. [Agent Skill Tái Sử Dụng (`hw04-playwright-automation`)](#8-agent-skill-tái-sử-dụng-hw04-playwright-automation)
9. [Bảng Tự Đánh Giá (Self-Assessment)](#9-bảng-tự-đánh-giá-self-assessment)

---

## 1. Thông Tin Chung & Liên Kết Nộp Bài

| Thông tin | Chi tiết |
| :--- | :--- |
| Môn học | Kiểm thử phần mềm (CS423 / CSC13003 - FIT@HCMUS) |
| Bài tập | HW04-AI - Automation Testing |
| Giảng viên & Trợ giảng | TS. Lâm Quang Vũ / TS. Trần Duy Hoàng / ThS. Trần Thị Bích Hạnh / ThS. Trương Phước Lộc / ThS. Hồ Tuấn Thanh |
| Sinh viên thực hiện | Lê Chí Hoàng Long - MSSV: `23120294` - Lớp: `CQ23/31` |
| Hệ thống được kiểm thử (`eshop-sut`) | EShop (`eshop-sut`): Web Storefront React/Vite (cổng `5173`), Web Admin React/Vite (cổng `5174`), Backend Node.js/Express + SQLite (cổng `3000`) |
| Công cụ tự động hóa | Playwright v1.61.1 (TypeScript) trên 3 trình duyệt: Chromium, Firefox, WebKit |
| Định danh HTML Report | Cấu hình trong `playwright.config.ts` hiển thị `Run by: 23120294 \| Timestamp: <ISO-8601>` |
| Repository GitHub công khai | [https://github.com/LCHLong/23120294_HW04_AI_Automation](https://github.com/LCHLong/23120294_HW04_AI_Automation) |
| Trang GitHub Issues (8 lỗi `eshop-sut`) | [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (Issues `#11`–`#18`) |
| Repository `eshop-sut` gốc & bản sử dụng | Repo gốc: [https://github.com/ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)<br>Repo nhóm sử dụng (giữ nguyên mã nguồn gốc): [https://github.com/KTPM2026/eshop-sut](https://github.com/KTPM2026/eshop-sut) |
| Video Demo (Task 2) | [https://youtu.be/-gPdHo0qobA](https://youtu.be/-gPdHo0qobA) |
| Video Demo Agent Skill | [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ) |

---

## 2. Các Chức Năng Kiểm Thử (Kế Thừa Từ HW02)

Ba chức năng giao diện web được tự động hóa trong HW04 kế thừa trực tiếp từ danh sách chức năng đã chọn ở HW02 (thuộc Pool A, Pool B và Pool C, không trùng lặp trong nhóm):

| Nhóm chức năng (Pool) | Mã | Tên chức năng |
| :--- | :---: | :--- |
| Pool A (Xác thực, Danh mục & Sản phẩm) | FR-01 | Đăng ký tài khoản (Account Registration) |
| Pool B (Giỏ hàng & Thanh toán) | FR-09 | Mã giảm giá (Discount Coupons) |
| Pool C (Quản trị Web Admin) | FR-12 | Kiểm soát truy cập (Access Control) |

---

## 3. Kiến Trúc Tự Động Hóa & Thiết Kế Kiểm Thử (Task 1)

### 3.1. Cấu trúc thư mục dự án

```text
23120294_HW04_AI_Automation_100/
├── README.md
├── repo_links.txt
├── git_commit_log.txt
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── data/
│   ├── fr01-register.json
│   ├── fr09-coupons.json
│   └── fr12-access-control.json
├── docs/
│   ├── ai_audit_report.md
│   ├── ai_audit_report.pdf
│   ├── bug_report.md
│   ├── bug_report.pdf
│   ├── main_report.md
│   └── main_report.pdf
├── playwright-report/
│   ├── data/
│   └── index.html
├── screenshots/
│   ├── bugs/
│   └── github-issues/
├── skill/
│   └── hw04-playwright-automation/
└── tests/
    ├── fr01-register.spec.ts
    ├── fr09-coupons.spec.ts
    └── fr12-access-control.spec.ts
```

### 3.2. Thiết kế Data-Driven, Assertion Patterns và đa trình duyệt

- **Data-Driven:** Toàn bộ 42 test case tách riêng trong 3 tệp JSON dưới `data/` (không hardcode trong `.spec.ts`), sinh email động theo trình duyệt để tránh xung đột dữ liệu.
- **Đa trình duyệt:** Cấu hình 3 project `chromium`, `firefox` (kèm `NO_PROXY` và `firefoxUserPrefs`), `webkit` chạy tuần tự (`workers: 1`) ổn định với SQLite.
- **Assertion Patterns (>= 6 mẫu / chức năng):** Tóm tắt trong bảng bên dưới.

| Chức năng / Kịch bản | Tệp dữ liệu JSON | Các mẫu Assertion sử dụng (>= 6 mẫu / chức năng) |
| :--- | :--- | :--- |
| FR-01 (`fr01-register.spec.ts`) | `data/fr01-register.json` (14 ca) | `toBeVisible()`, `toContainText()`, `toHaveURL()`, `toHaveAttribute()`, `toHaveValue()`, kiểm tra HTTP status/DOM |
| FR-09 (`fr09-coupons.spec.ts`) | `data/fr09-coupons.json` (14 ca) | `toBeVisible()`/`not.toBeVisible()`, `toContainText()`, `toHaveValue()`, `toBeDisabled()`/`toBeEnabled()`, `toHaveURL()`, HTTP status & regex tiền tệ |
| FR-12 (`fr12-access-control.spec.ts`) | `data/fr12-access-control.json` (14 ca) | `toBeVisible()`, `toHaveCount()`, `toHaveValue()`, `toContainText()`, `toHaveURL()`, `expect.poll()` cho `alert()`, HTTP API status & `localStorage` |

---

## 4. Danh Mục Chi Tiết 42 Test Case Tự Động Hóa

Mỗi chức năng gồm 14 test case (tổng cộng 42 test case), bao quát các nhánh hợp lệ (positive), ngoại lệ (negative) và giá trị biên (edge).

### 4.1. FR-01: Đăng ký tài khoản (14 test case)

| Mã TC | Loại | Mô tả kịch bản kiểm thử (`fr01-register.json`) | Kết quả thực thi |
| :--- | :--- | :--- | :--- |
| TC01 | positive | Valid registration with password matching SUT regex redirects to login | Pass (3/3) |
| TC02 | positive | Newly registered user can log in and see greeting in header | Pass (3/3) |
| TC03 | positive | Registration page displays required UI elements and navigates to login link | Pass (3/3) |
| TC04 | negative | Empty all fields prevents form submission via HTML5 required validation | Pass (3/3) |
| TC05 | negative | Empty name field prevents form submission | Pass (3/3) |
| TC06 | negative | Empty email field prevents form submission | Pass (3/3) |
| TC07 | negative | Password shorter than 8 characters shows weak password error | Pass (3/3) |
| TC08 | negative | Password without uppercase letter shows weak password error | Pass (3/3) |
| TC09 | negative | Password without lowercase letter shows weak password error | Pass (3/3) |
| TC10 | negative | Password without numeric digit shows weak password error | Pass (3/3) |
| TC11 | edge_bug | Strong password with special character (`!`) should be accepted per UI specification | Fail |
| TC12 | edge_bug | Invalid email format without `@` domain should be rejected | Fail |
| TC13 | edge_bug | Duplicate email registration should be rejected with 4xx error | Fail |
| TC14 | edge | Registration with Vietnamese Unicode name succeeds and displays correctly after login | Pass (3/3) |

### 4.2. FR-09: Mã giảm giá (14 test case)

| Mã TC | Loại | Mô tả kịch bản kiểm thử (`fr09-coupons.json`) | Kết quả thực thi |
| :--- | :--- | :--- | :--- |
| TC01 | positive | Apply valid fixed-amount coupon BIGBUY when order total exceeds minimum 500,000 VND | Pass (3/3) |
| TC02 | positive | Apply valid fixed-amount coupon VIP100 when order total exceeds minimum 300,000 VND | Pass (3/3) |
| TC03 | positive | Apply coupon with lowercase letters and surrounding spaces (trimmed and uppercased) | Pass (3/3) |
| TC04 | positive | Apply valid 10% percent coupon SAVE10 on 1,000,000 VND (exposes percent formula bug: `1 - discount_value`) | Fail |
| TC05 | negative | Apply a non-existent coupon code INVALID999 | Pass (3/3) |
| TC06 | negative | Apply an expired coupon EXPIRED (`expired_at: 2020-01-01`) | Pass (3/3) |
| TC07 | negative | Apply BIGBUY when order total is 499,999 VND (just below 500,000 VND minimum) | Pass (3/3) |
| TC08 | negative | Apply SAVE10 when order total is 299,999 VND (just below 300,000 VND minimum) | Pass (3/3) |
| TC09 | negative | Apply button remains disabled when coupon input contains only whitespace | Pass (3/3) |
| TC10 | negative | SQL injection payload in coupon code is safely rejected | Pass (3/3) |
| TC11 | edge | Boundary value: order total equals exact minimum 500,000 VND for BIGBUY (exposes `>` vs `>=` bug) | Fail |
| TC12 | edge | Boundary value: order total equals exact minimum 300,000 VND for VIP100 (exposes `>` vs `>=` bug) | Fail |
| TC13 | edge | Changing order total after applying a coupon resets the coupon result and updates grand total | Pass (3/3) |
| TC14 | edge | Re-applying single-use coupon BIGBUY after completing checkout is rejected due to `max_uses_per_user=1` | Pass (3/3) |

### 4.3. FR-12: Kiểm soát truy cập (14 test case)

| Mã TC | Loại | Mô tả kịch bản kiểm thử (`fr12-access-control.json`) | Kết quả thực thi |
| :--- | :--- | :--- | :--- |
| TC-FR12-01 | negative | Unauthenticated visitor on Web Admin sees Admin Login form and no sidebar | Pass (3/3) |
| TC-FR12-02 | positive | Valid admin login grants access to EShop Admin Dashboard and stores `adminToken` | Pass (3/3) |
| TC-FR12-03 | positive | Authenticated admin can navigate all protected admin tabs | Pass (3/3) |
| TC-FR12-04 | negative | Regular user login on Web Admin is blocked with role alert | Pass (3/3) |
| TC-FR12-05 | negative | Invalid credentials on Web Admin show failure alert and keep login form | Pass (3/3) |
| TC-FR12-06 | positive | Admin session persists across page reload when `adminToken` is valid | Pass (3/3) |
| TC-FR12-07 | positive | Admin logout clears `adminToken` and returns to Admin Login form | Pass (3/3) |
| TC-FR12-08 | edge | Tampered `adminToken` in `localStorage` is rejected and cleared on load | Pass (3/3) |
| TC-FR12-09 | negative | Unauthenticated requests to protected APIs return 401 Unauthorized | Pass (3/3) |
| TC-FR12-10 | edge | Malformed Bearer token on protected admin API returns 403 Forbidden | Pass (3/3) |
| TC-FR12-11 | positive | Storefront regular user login grants user session and header greeting | Pass (3/3) |
| TC-FR12-12 | negative | `[BUG-FR12-01]` Regular user JWT should be rejected (403) by `/api/admin/users` | Fail |
| TC-FR12-13 | negative | `[BUG-FR12-02]` Injecting regular user JWT into `adminToken` should not grant Admin UI access | Fail |
| TC-FR12-14 | negative | Unauthenticated visit to `/profile` on storefront blocks profile and order data | Pass (3/3) |

---

## 5. Kết Quả Thực Thi Đa Trình Duyệt & Báo Cáo HTML

Toàn bộ 42 test case được thực thi trên 3 trình duyệt (Chromium, Firefox, WebKit), tạo thành 9 lượt chạy trình duyệt (browser runs) với 126 lượt thực thi: 102 lượt Pass, 24 lượt Fail và 0 lượt Skipped.

| Chức năng | Số TC | Chromium (P/F) | Firefox (P/F) | WebKit (P/F) | Tổng lượt chạy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| FR-01: Đăng ký tài khoản (`fr01-register.spec.ts`) | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 runs (42 lượt) |
| FR-09: Mã giảm giá (`fr09-coupons.spec.ts`) | 14 | 11 / 3 | 11 / 3 | 11 / 3 | 3 runs (42 lượt) |
| FR-12: Kiểm soát truy cập (`fr12-access-control.spec.ts`) | 14 | 12 / 2 | 12 / 2 | 12 / 2 | 3 runs (42 lượt) |
| **Tổng cộng** | **42** | **34 / 8** | **34 / 8** | **34 / 8** | **9 runs (126 lượt)** |

- **Tính nhất quán 100% giữa 3 trình duyệt:** Cả 24 lượt Fail (8 ca trên mỗi trình duyệt) đều là lỗi thực sự của `eshop-sut`, không có lỗi kịch bản kiểm thử và không có test chập chờn (flaky).
- **Định danh và cách mở báo cáo HTML Playwright:** Báo cáo tại `playwright-report/index.html` hiển thị rõ metadata `Run by: 23120294 | Timestamp: <ISO-8601>`. Lưu ý không mở trực tiếp bằng giao thức `file://` (bị chặn CORS); cần chạy lệnh `npx playwright show-report` trong thư mục dự án.

---

## 6. Đánh Giá Của Con Người & Phân Tích Lỗ Hổng AI (Human Review)

### 6.1. Các lỗi trong script do AI sinh ra và cách con người sửa

Trong quá trình kiểm tra và chạy thực tế các kịch bản do AI tạo ban đầu, tôi đã phát hiện và khắc phục 8 nhóm sai sót kỹ thuật quan trọng:

| Phạm vi | Lỗi / Thiếu sót của AI | Chỉnh sửa của sinh viên (Human Fix) |
| :--- | :--- | :--- |
| Cấu hình (`playwright.config.ts`) | Thiếu xử lý `HTTP_PROXY` và cổng bị chặn trên Firefox (`5173`, `5174`, `3000`). | Bổ sung `NO_PROXY=localhost,127.0.0.1`, `firefoxUserPrefs` (`network.security.ports.banned.override`, `network.proxy.type: 0`) và mặc định `STUDENT_ID = '23120294'`. |
| FR-01 (`TC03` & Form) | Dùng `getByLabel()` dù `Register.jsx` không có `htmlFor`/`id`; dùng `getByRole('link', { name: 'Đăng nhập' })` trùng 2 phần tử header và main (strict-mode). | Đổi sang selector `form div:has(> label:text-is('...')) input` và giới hạn phạm vi `page.getByRole('main').getByRole('link', { name: 'Đăng nhập' })`. |
| FR-01 (Dữ liệu JSON) | Sử dụng email tĩnh gây xung đột trạng thái khi chạy nối tiếp qua 3 trình duyệt. | Bổ sung trường `emailPrefix` kết hợp `browserName` + timestamp/random để tạo email duy nhất cho mỗi lượt chạy. |
| FR-09 (`TC14` & API) | Giả định `POST /api/register` trả mã `201` (thực tế `server.js` trả `200`) và dùng `page.goto('/')` làm mất trạng thái `AuthContext`. | Sửa thành `expect(regRes.status()).toBe(200)` và điều hướng SPA thông qua nút `'Quay lại trang chủ'`. |
| FR-09 (Flaky Wait & Locale) | Dùng chờ cứng `page.waitForTimeout(200)` trước khi chụp ảnh lỗi và so khớp cứng dấu phẩy tiền tệ. | Thay bằng chờ xác định `expect(successBox.or(errorMsg)).toBeVisible()` và dùng regex `[.,]` (ví dụ `950[.,]000`) để tương thích cả Chromium, Firefox và WebKit. |
| FR-12 (`TC-FR12-11`) | Suy đoán trang `/login` dùng `input[type='email']` và nút `'Đăng nhập'` gây timeout. | Kiểm tra `Login.jsx` thấy cả hai ô đều có `type='text'` (nhãn `Username` / `Mật khẩu`) và nút bấm là `'Sign In'`; cập nhật selector khớp DOM thực tế. |
| FR-12 (`TC-FR12-05`) | Dùng tài khoản `admin@eshop.com` cho ca đăng nhập sai mật khẩu, kích hoạt cơ chế khóa tài khoản (`login_attempts += 2`, khóa khi `>= 3`) làm hỏng các ca kiểm thử phía sau. | Chuyển ca âm tính sang tài khoản `nonexistent_admin@eshop.com` để cô lập hoàn toàn dữ liệu và bảo toàn trạng thái tài khoản admin dùng chung. |
| FR-12 (`TC-FR12-14`) | Kỳ vọng hành vi trang `/profile` chưa thống nhất với luồng bảo vệ thực tế của ứng dụng. | Chuẩn hóa kiểm tra hiển thị `'Vui lòng đăng nhập'`, ẩn dữ liệu hồ sơ/đơn hàng và xác nhận `token === null`. |

### 6.2. Phân tích nguyên nhân AI bỏ sót (Gap Analysis)

- **Thiếu ngữ cảnh mã nguồn thực tế (Prompt & Context Gap):** Khi không cung cấp trực tiếp mã nguồn JSX và route Express, mô hình ngôn ngữ có xu hướng suy đoán theo quy ước phổ biến (ví dụ nút `'Đăng nhập'`, `input type='email'`, HTTP `201 Created`) thay vì hành vi đặc thù của `eshop-sut`.
- **Điểm mù về phụ thuộc trạng thái (Stateful Dependencies):** AI thường thiết kế từng test case độc lập trên lý thuyết mà bỏ qua tác động dây chuyền trên cơ sở dữ liệu SQLite dùng chung (trùng email đăng ký, bộ đếm khóa tài khoản admin sau nhiều lần nhập sai).
- **Giả định đơn trình duyệt (Single-Browser Assumption):** Các khác biệt về định dạng số `toLocaleString()`, chính sách chặn cổng cục bộ của Firefox và hành vi HTML5 validation chỉ lộ rõ khi thực thi thực tế trên cả 3 engine trình duyệt.

---

## 7. Tổng Hợp 8 Lỗi Thực Tế Của `eshop-sut` & Các Ca Không Tự Động Hóa

Toàn bộ **8 lỗi thực sự của `eshop-sut`** (24 lượt fail đồng nhất trên 3 trình duyệt) đã được ghi nhận chi tiết trong `docs/bug_report.md` / `docs/bug_report.pdf` và báo cáo công khai lên GitHub Issues [KTPM2026/HW04#11–#18](https://github.com/KTPM2026/HW04/issues):

| Mã lỗi | Chức năng / TC | Mức độ | Issue | Mô tả tóm tắt lỗi `eshop-sut` |
| :--- | :--- | :---: | :---: | :--- |
| BUG-FR01-01 | FR-01 / TC11 | Cao | [#11](https://github.com/KTPM2026/HW04/issues/11) | Từ chối mật khẩu hợp lệ có ký tự đặc biệt `!` (`Test1234!`) với lỗi `'Mật khẩu quá yếu!...'`. |
| BUG-FR01-02 | FR-01 / TC12 | Cao | [#12](https://github.com/KTPM2026/HW04/issues/12) | Chấp nhận chuỗi không phải định dạng email (`not-an-email-format`, HTTP 200) và chuyển thẳng sang `/login`. |
| BUG-FR01-03 | FR-01 / TC13 | Nghiêm trọng | [#13](https://github.com/KTPM2026/HW04/issues/13) | Cho phép đăng ký trùng email đã tồn tại (`test@eshop.com`, HTTP 200) và chuyển thẳng sang `/login`. |
| BUG-FR09-01 | FR-09 / TC04 | Nghiêm trọng | [#14](https://github.com/KTPM2026/HW04/issues/14) | Áp dụng mã phần trăm `SAVE10` (10%) cho đơn `1,000,000 ₫` cho tiền giảm `-9,000,000 ₫`, tổng tăng lên `10,000,000 ₫`. |
| BUG-FR09-02 | FR-09 / TC11 | Trung bình | [#15](https://github.com/KTPM2026/HW04/issues/15) | Đơn hàng có tổng tiền đúng bằng ngưỡng tối thiểu `500,000 ₫` bị từ chối khi áp dụng mã `BIGBUY`. |
| BUG-FR09-03 | FR-09 / TC12 | Trung bình | [#16](https://github.com/KTPM2026/HW04/issues/16) | Đơn hàng có tổng tiền đúng bằng ngưỡng tối thiểu `300,000 ₫` bị từ chối khi áp dụng mã `VIP100`. |
| BUG-FR12-01 | FR-12 / TC-FR12-12 | Nghiêm trọng | [#17](https://github.com/KTPM2026/HW04/issues/17) | API `GET /api/admin/users` trả HTTP 200 OK kèm danh sách người dùng khi gọi bằng JWT khách hàng thường thay vì 403. |
| BUG-FR12-02 | FR-12 / TC-FR12-13 | Nghiêm trọng | [#18](https://github.com/KTPM2026/HW04/issues/18) | Giao diện Web Admin cho phép tải toàn bộ bảng điều khiển EShop Admin khi gán JWT của khách hàng thường vào `adminToken`. |

**Các test case không tự động hóa:** Không có - toàn bộ 42/42 test case của 3 chức năng FR-01, FR-09 và FR-12 đã được tự động hóa hoàn chỉnh, chạy thông suốt trên cả 3 trình duyệt Chromium, Firefox và WebKit.

---

## 8. Agent Skill Tái Sử Dụng (`hw04-playwright-automation`)

Tôi đã xây dựng và kiểm chứng một Agent Skill tái sử dụng đặt tại `skill/hw04-playwright-automation/` (video demo: [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ)) nhằm chuẩn hóa quy trình sinh và bảo trì kiểm thử tự động Playwright theo mô hình Data-Driven đa trình duyệt. Quy trình 6 bước trong Skill gồm:

1. **Kiểm tra mã nguồn `eshop-sut` trước khi sinh test:** Đọc trước component JSX và API Express để xác định chính xác selector, nhãn nút bấm, mã HTTP và các cơ chế trạng thái (như khóa tài khoản).
2. **Tách dữ liệu kiểm thử ra JSON:** Lưu tối thiểu 12 test case (positive, negative, edge) trong `data/<feature>.json`, sử dụng tiền tố sinh dữ liệu động để tránh xung đột đa trình duyệt.
3. **Sinh kịch bản đa dạng Assertion:** Áp dụng tối thiểu 3–6 mẫu assertion khác nhau (UI, URL, thuộc tính, giá trị, HTTP status, `localStorage`) và không dùng chờ cứng `waitForTimeout`.
4. **Cấu hình ma trận 3 trình duyệt & định danh báo cáo:** Tích hợp sẵn cấu hình Chromium, Firefox (kèm `firefoxUserPrefs` và `NO_PROXY`), WebKit và metadata `Run by: <STUDENT_ID> | Timestamp`.
5. **Phân loại ca thất bại trước khi sửa:** Khi có test fail, kiểm tra nguyên nhân để phân biệt lỗi do kịch bản (cần sửa selector, điều kiện chờ hoặc dữ liệu) với lỗi thực tế của `eshop-sut` (giữ nguyên assertion fail để ghi nhận lỗi, không sửa yếu assertion cho qua).
6. **Tự động hóa minh chứng lỗi:** Chụp ảnh màn hình lỗi vào `screenshots/bugs/` và chuẩn hóa báo cáo lỗi để đăng GitHub Issues.

---

## 9. Bảng Tự Đánh Giá (Self-Assessment)

| STT | Tiêu chí đánh giá | Tối đa | Tự đánh giá | Minh chứng & Ghi chú |
| :---: | :--- | :---: | :---: | :--- |
| 1 | Task 1 - Chức năng A (FR-01: Đăng ký tài khoản) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (33 pass / 9 lỗi `eshop-sut`) |
| 1 | Task 1 - Chức năng B (FR-09: Mã giảm giá) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (33 pass / 9 lỗi `eshop-sut`) |
| 1 | Task 1 - Chức năng C (FR-12: Kiểm soát truy cập) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (36 pass / 6 lỗi `eshop-sut`) |
| 2 | Task 2 - Video Demo (Tiếng Việt, >=5 phút, `whoami`/`hostname`, >=1 AI fix) | 15 | 15 | Đã hoàn thành và đăng tải YouTube Unlisted: [https://youtu.be/-gPdHo0qobA](https://youtu.be/-gPdHo0qobA) |
| 3 | Agent Skills (`hw04-playwright-automation`) | 10 | 10 | Lưu tại `skill/hw04-playwright-automation/`; Video demo: [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ) |
| **Tổng cộng** | | **100** | **100** | **Hoàn thiện đầy đủ các hạng mục Task 1, Task 2 và Agent Skill** |
