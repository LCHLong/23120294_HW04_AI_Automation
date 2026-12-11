# HW04 – Báo Cáo Lỗi Hệ Thống (Bug Report – EShop SUT)

Tài liệu này tổng hợp toàn bộ các lỗi thực sự của Hệ thống được kiểm thử (**EShop SUT**) được phát hiện trong quá trình chạy bộ kiểm thử tự động Playwright trên cả 3 trình duyệt (Chromium, Firefox, WebKit) cho 3 chức năng: **FR-01 (Đăng ký tài khoản)**, **FR-09 (Mã giảm giá)** và **FR-12 (Kiểm soát truy cập)**.

---

## Bảng Tổng Hợp Lỗi Phát Hiện (8 Nhóm Lỗi / 9 Ca Kiểm Thử Fail Nhất Quán Trên 3 Trình Duyệt)

| Mã lỗi | Chức năng | Test Case | Mức độ | Mô tả ngắn gọn | Ảnh chụp minh họa |
|---|---|---|---|---|---|
| **BUG-FR01-01** | FR-01 | `TC11` | Cao (High) | `Register.jsx` (dòng 16) viết nhầm `\s` (khoảng trắng) thay vì ký tự đặc biệt trong regex mật khẩu, khiến mật khẩu hợp lệ `Test1234!` bị từ chối với thông báo `"Mật khẩu quá yếu!..."` | [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png) |
| **BUG-FR01-02** | FR-01 | `TC12` | Cao (High) | Chấp nhận chuỗi không phải định dạng email (`not-an-email-format`, HTTP `200`), không hiển thị lỗi và chuyển thẳng sang `/login` | [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png) |
| **BUG-FR01-03** | FR-01 | `TC13` | Nghiêm trọng (Critical) | `POST /api/register` cho phép đăng ký trùng email (`test@eshop.com`, HTTP `200`), không hiển thị lỗi và chuyển thẳng sang `/login` | [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png) |
| **BUG-FR09-01** | FR-09 | `TC04` | Nghiêm trọng (Critical) | Công thức tính giảm giá theo % dùng `1 - discount_value` thay vì `discount_value / 100` (`SAVE10` làm tổng tiền tăng thành `10,000,000 ₫`) | [fr09-bug-percent-formula-chromium.png](../screenshots/bugs/fr09-bug-percent-formula-chromium.png) |
| **BUG-FR09-02** | FR-09 | `TC11` | Trung bình (Medium) | Kiểm tra đơn tối thiểu dùng toán tử `>` thay vì `>=`, từ chối đơn đúng mức tối thiểu (`BIGBUY` 500,000 ₫) | [fr09-bug-min-order-boundary-bigbuy-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png) |
| **BUG-FR09-03** | FR-09 | `TC12` | Trung bình (Medium) | Kiểm tra đơn tối thiểu dùng toán tử `>` thay vì `>=`, từ chối đơn đúng mức tối thiểu (`VIP100` 300,000 ₫) | [fr09-bug-min-order-boundary-vip100-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png) |
| **BUG-FR12-01** | FR-12 | `TC-FR12-12` | Nghiêm trọng (Critical) | API `GET /api/admin/users` (và `/api/admin/*`) trả về HTTP `200` cho JWT của người dùng thường thay vì `403 Forbidden` | *(Xác minh trực tiếp qua API response trong Playwright)* |
| **BUG-FR12-02** | FR-12 | `TC-FR12-13` | Nghiêm trọng (Critical) | Giao diện Admin cho phép tải toàn bộ bảng điều khiển `EShop Admin` khi gắn JWT người dùng thường vào `localStorage.adminToken` | [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png) |
| **BUG-FR12-03** | FR-12 | `TC-FR12-14` | Cao (High) | Truy cập `/profile` khi chưa đăng nhập vẫn hiển thị trang Profile thay vì chuyển hướng về `/login` | [fr12-bug-unauth-profile.png](../screenshots/bugs/fr12-bug-unauth-profile.png) |

*(Lưu ý: `BUG-FR09-01`, `BUG-FR09-02` và `BUG-FR09-03` có đầy đủ ảnh chụp trên cả 3 trình duyệt Chromium, Firefox, WebKit trong thư mục `screenshots/bugs/` — tổng cộng 14 tệp ảnh.)*

---

## Chi Tiết Các Lỗi

### 1. BUG-FR01-01: `Register.jsx` (dòng 16) viết nhầm `\s` thay vì ký tự đặc biệt khiến `Test1234!` bị từ chối
- **Chức năng / Test Case:** FR-01 / `TC11`
- **Mức độ:** Cao (High)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`http://localhost:3000`)
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập email hợp lệ và họ tên.
  3. Nhập mật khẩu `Test1234!` (đủ 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt `!`).
  4. Nhấn nút `Đăng Ký`.
- **Kết quả mong đợi:** Mật khẩu `Test1234!` đáp ứng yêu cầu mật khẩu mạnh và hệ thống cho phép đăng ký thành công.
- **Kết quả thực tế:** Do `Register.jsx` (dòng 16) viết nhầm `\s` (ký tự khoảng trắng) thay vì ký tự đặc biệt trong regex kiểm tra mật khẩu mạnh (`flawedStrongPasswordRegex`), mật khẩu hợp lệ có dấu `!` như `Test1234!` bị từ chối với thông báo lỗi `"Mật khẩu quá yếu!..."`.
- **Ảnh chụp:** [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png)

### 2. BUG-FR01-02: Chấp nhận định dạng email không hợp lệ và chuyển thẳng sang `/login`
- **Chức năng / Test Case:** FR-01 / `TC12`
- **Mức độ:** Cao (High)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập `not-an-email-format` vào ô Email và mật khẩu hợp lệ.
  3. Nhấn nút `Đăng Ký`.
- **Kết quả mong đợi:** Frontend hoặc Backend từ chối định dạng email sai, hiển thị thông báo lỗi và trả về mã HTTP 4xx.
- **Kết quả thực tế:** `Register.jsx` dùng `type="text"` không kiểm tra định dạng email và `POST /api/register` chấp nhận `not-an-email-format` với mã HTTP `200`; hệ thống **không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang `/login`**. Ảnh chụp bên dưới ghi nhận trực tiếp dữ liệu `not-an-email-format` trên form `/register` trước khi bấm `Đăng Ký`.
- **Ảnh chụp:** [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png)

### 3. BUG-FR01-03: Cho phép đăng ký trùng email đã tồn tại và chuyển thẳng sang `/login`
- **Chức năng / Test Case:** FR-01 / `TC13`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Các bước tái hiện:**
  1. Sử dụng email đã tồn tại trong CSDL (`test@eshop.com`).
  2. Điền `test@eshop.com` vào form `/register` và nhấn `Đăng Ký`.
- **Kết quả mong đợi:** Hệ thống từ chối email trùng lặp (HTTP `400`/`409`) và hiển thị thông báo lỗi.
- **Kết quả thực tế:** `POST /api/register` và bảng `users` thiếu ràng buộc `UNIQUE`/kiểm tra trùng lặp, trả về HTTP `200`; hệ thống **không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang `/login`**. Ảnh chụp bên dưới ghi nhận trực tiếp `test@eshop.com` trên form `/register` trước khi bấm `Đăng Ký`.
- **Ảnh chụp:** [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png)

### 4. BUG-FR09-01: Sai công thức tính giảm giá theo phần trăm (`1 - discount_value`)
- **Chức năng / Test Case:** FR-09 / `TC04`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Storefront (`http://localhost:5173/cart`), Backend (`POST /api/apply-coupon`)
- **Các bước tái hiện:**
  1. Thêm sản phẩm vào giỏ hàng với tổng tiền `1,000,000 ₫`.
  2. Áp dụng mã giảm giá `SAVE10` (giảm `10%`).
- **Kết quả mong đợi:** Số tiền giảm là `100,000 ₫` và tổng tiền sau giảm là `900,000 ₫`.
- **Kết quả thực tế:** `server.js` tính theo công thức `total_amount * (1 - coupon.discount_value)` thay vì `discount_value / 100`, dẫn tới mức giảm `-9,000,000 ₫` và tổng tiền bị tăng vọt thành `10,000,000 ₫`.
- **Ảnh chụp:** [fr09-bug-percent-formula-chromium.png](../screenshots/bugs/fr09-bug-percent-formula-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-percent-formula-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-percent-formula-webkit.png)

### 5. BUG-FR09-02 & BUG-FR09-03: Kiểm tra giá trị đơn hàng tối thiểu dùng `>` thay vì `>=`
- **Chức năng / Test Case:** FR-09 / `TC11` (`BIGBUY`), `TC12` (`VIP100`)
- **Mức độ:** Trung bình (Medium)
- **Môi trường:** Web Storefront, Backend (`POST /api/apply-coupon`)
- **Các bước tái hiện:**
  1. Tạo giỏ hàng có tổng tiền đúng bằng `500,000 ₫` và áp dụng mã `BIGBUY` (điều kiện tối thiểu `500,000 ₫`).
  2. Tạo giỏ hàng có tổng tiền đúng bằng `300,000 ₫` và áp dụng mã `VIP100` (điều kiện tối thiểu `300,000 ₫`).
- **Kết quả mong đợi:** Đơn hàng đạt đúng ngưỡng tối thiểu phải được áp dụng mã giảm giá hợp lệ.
- **Kết quả thực tế:** `POST /api/apply-coupon` so sánh `total_amount > coupon.min_order_amount` thay vì `>=`, nên từ chối cả hai trường hợp biên.
- **Ảnh chụp:**
  - `BIGBUY`: [Chromium](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-webkit.png)
  - `VIP100`: [Chromium](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-webkit.png)

### 6. BUG-FR12-01: API quản trị thiếu kiểm tra phân quyền (`req.user.role === 'admin'`)
- **Chức năng / Test Case:** FR-12 / `TC-FR12-12`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Backend (`GET /api/admin/users`)
- **Các bước tái hiện:**
  1. Đăng nhập bằng tài khoản khách hàng thường (`role: 'user'`) để lấy JWT hợp lệ.
  2. Gửi request `GET /api/admin/users` với header `Authorization: Bearer <user_jwt>`.
- **Kết quả mong đợi:** Server trả về HTTP `403 Forbidden`.
- **Kết quả thực tế:** `server.js` chỉ gọi middleware `authenticateToken` mà không kiểm tra `req.user.role === 'admin'`, trả về HTTP `200` kèm toàn bộ danh sách người dùng.

### 7. BUG-FR12-02: Giao diện Admin hiển thị bảng điều khiển với token người dùng thường
- **Chức năng / Test Case:** FR-12 / `TC-FR12-13`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Admin (`http://localhost:5174`)
- **Các bước tái hiện:**
  1. Gán JWT của tài khoản khách hàng thường vào `localStorage.adminToken` tại `http://localhost:5174`.
  2. Truy cập trang quản trị.
- **Kết quả mong đợi:** Hệ thống từ chối quyền truy cập và chuyển hướng về trang đăng nhập Admin.
- **Kết quả thực tế:** Giao diện `EShop Admin` hiển thị đầy đủ dashboard mà không kiểm tra vai trò (role) của token.
- **Ảnh chụp:** [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png)

### 8. BUG-FR12-03: Đường dẫn `/profile` không bảo vệ khi chưa đăng nhập
- **Chức năng / Test Case:** FR-12 / `TC-FR12-14`
- **Mức độ:** Cao (High)
- **Môi trường:** Web Storefront (`http://localhost:5173/profile`)
- **Các bước tái hiện:**
  1. Xóa sạch `localStorage` / cookie (trạng thái chưa đăng nhập).
  2. Truy cập trực tiếp `http://localhost:5173/profile`.
- **Kết quả mong đợi:** Người dùng bị chuyển hướng về trang `/login`.
- **Kết quả thực tế:** Trang Profile vẫn được render trực tiếp dù chưa xác thực.
- **Ảnh chụp:** [fr12-bug-unauth-profile.png](../screenshots/bugs/fr12-bug-unauth-profile.png)
