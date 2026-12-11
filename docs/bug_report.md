# HW04 – Báo Cáo Lỗi Hệ Thống (Bug Report – EShop SUT)

- **Sinh viên thực hiện:** Lê Chí Hoàng Long
- **MSSV:** `23120294`
- **Repository GitHub:** [https://github.com/LCHLong/23120294_HW04_AI_Automation](https://github.com/LCHLong/23120294_HW04_AI_Automation)
- **Trang GitHub Issues:** [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (`#11`–`#18`)

Tài liệu này tổng hợp toàn bộ **8 lỗi thực sự** của Hệ thống được kiểm thử (**EShop SUT**) được phát hiện theo góc nhìn kiểm thử hộp đen (black-box) trong quá trình chạy bộ kiểm thử tự động Playwright trên cả 3 trình duyệt (Chromium, Firefox, WebKit) cho 3 chức năng: **FR-01 (Đăng ký tài khoản)**, **FR-09 (Mã giảm giá)** và **FR-12 (Kiểm soát truy cập)**.

---

## Bảng Tổng Hợp Lỗi Phát Hiện (8 Lỗi Thực Tế Nhất Quán Trên 3 Trình Duyệt)

Thư mục `screenshots/bugs/` chứa đầy đủ **14 tệp ảnh chụp** minh chứng (3 ảnh cho FR-01, 9 ảnh cho FR-09 trên 3 trình duyệt, và 2 ảnh cho FR-12).

| Mã lỗi | Chức năng | Test Case | Mức độ | GitHub Issue | Mô tả ngắn gọn | Ảnh chụp minh họa |
|---|---|---|---|---|---|---|
| **BUG-FR01-01** | FR-01 | `TC11` | Cao (High) | [#11](https://github.com/KTPM2026/HW04/issues/11) | Hệ thống từ chối mật khẩu hợp lệ có ký tự đặc biệt `!` (`Test1234!`) với thông báo `"Mật khẩu quá yếu!..."` | [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png) |
| **BUG-FR01-02** | FR-01 | `TC12` | Cao (High) | [#12](https://github.com/KTPM2026/HW04/issues/12) | Hệ thống chấp nhận chuỗi không phải định dạng email (`not-an-email-format`, HTTP `200`), không hiển thị lỗi và chuyển thẳng sang `/login` | [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png) |
| **BUG-FR01-03** | FR-01 | `TC13` | Nghiêm trọng (Critical) | [#13](https://github.com/KTPM2026/HW04/issues/13) | Hệ thống cho phép đăng ký trùng email đã tồn tại (`test@eshop.com`, HTTP `200`), không hiển thị lỗi và chuyển thẳng sang `/login` | [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png) |
| **BUG-FR09-01** | FR-09 | `TC04` | Nghiêm trọng (Critical) | [#14](https://github.com/KTPM2026/HW04/issues/14) | Áp dụng mã giảm giá theo phần trăm `SAVE10` (`10%`) cho đơn `1,000,000 ₫` làm tiền giảm thành `-9,000,000 ₫` và tổng tiền tăng vọt lên `10,000,000 ₫` | [fr09-bug-percent-formula-chromium.png](../screenshots/bugs/fr09-bug-percent-formula-chromium.png) |
| **BUG-FR09-02** | FR-09 | `TC11` | Trung bình (Medium) | [#15](https://github.com/KTPM2026/HW04/issues/15) | Đơn hàng có tổng tiền đúng bằng ngưỡng tối thiểu `500,000 ₫` bị từ chối khi áp dụng mã `BIGBUY` | [fr09-bug-min-order-boundary-bigbuy-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png) |
| **BUG-FR09-03** | FR-09 | `TC12` | Trung bình (Medium) | [#16](https://github.com/KTPM2026/HW04/issues/16) | Đơn hàng có tổng tiền đúng bằng ngưỡng tối thiểu `300,000 ₫` bị từ chối khi áp dụng mã `VIP100` | [fr09-bug-min-order-boundary-vip100-chromium.png](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png) |
| **BUG-FR12-01** | FR-12 | `TC-FR12-12` | Nghiêm trọng (Critical) | [#17](https://github.com/KTPM2026/HW04/issues/17) | API `GET /api/admin/users` trả về HTTP `200 OK` kèm danh sách người dùng khi gọi bằng token của tài khoản khách hàng thường thay vì `403 Forbidden` | [fr12-bug-api-rbac-200.png](../screenshots/bugs/fr12-bug-api-rbac-200.png) |
| **BUG-FR12-02** | FR-12 | `TC-FR12-13` | Nghiêm trọng (Critical) | [#18](https://github.com/KTPM2026/HW04/issues/18) | Giao diện Admin cho phép tải toàn bộ bảng điều khiển `EShop Admin` khi dùng token của tài khoản khách hàng thường | [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png) |

---

## Chi Tiết Các Lỗi (Kiểm Thử Hộp Đen)

### 1. BUG-FR01-01: Mật khẩu hợp lệ chứa ký tự đặc biệt (`!`) bị từ chối với lỗi `"Mật khẩu quá yếu!..."`
- **Chức năng / Test Case:** FR-01 / `TC11`
- **Mức độ:** Cao (High)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`http://localhost:3000`)
- **Dữ liệu đầu vào:** Email hợp lệ, Họ tên hợp lệ, Mật khẩu `Test1234!` (8+ ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt `!`).
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Điền đầy đủ email, họ tên và nhập mật khẩu `Test1234!` vào cả hai ô Mật khẩu và Xác nhận mật khẩu.
  3. Nhấn nút `Đăng Ký`.
- **Kết quả mong đợi (theo đặc tả & hướng dẫn UI):** Mật khẩu `Test1234!` đáp ứng đầy đủ yêu cầu mật khẩu mạnh và hệ thống cho phép đăng ký thành công.
- **Kết quả thực tế:** Hệ thống từ chối đăng ký và hiển thị thông báo lỗi màu đỏ `"Mật khẩu quá yếu!..."` mặc dù mật khẩu đã có ký tự đặc biệt `!` (chỉ chấp nhận khi nhập khoảng trắng thay vì ký tự đặc biệt).
- **Ảnh chụp:** [fr01-bug-password-regex.png](../screenshots/bugs/fr01-bug-password-regex.png)

### 2. BUG-FR01-02: Chấp nhận định dạng email không hợp lệ và chuyển thẳng sang `/login`
- **Chức năng / Test Case:** FR-01 / `TC12`
- **Mức độ:** Cao (High)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Dữ liệu đầu vào:** Email `not-an-email-format`, Mật khẩu hợp lệ.
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập `not-an-email-format` vào ô Email và nhập mật khẩu hợp lệ.
  3. Nhấn nút `Đăng Ký`.
- **Kết quả mong đợi:** Hệ thống từ chối định dạng email không hợp lệ, hiển thị thông báo lỗi trên giao diện và API trả về mã lỗi HTTP 4xx.
- **Kết quả thực tế:** API `POST /api/register` chấp nhận chuỗi `not-an-email-format` với mã HTTP `200`; giao diện **không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang trang `/login`**. Ảnh chụp ghi nhận trạng thái form `/register` với dữ liệu `not-an-email-format` ngay trước khi nhấn `Đăng Ký`.
- **Ảnh chụp:** [fr01-bug-invalid-email.png](../screenshots/bugs/fr01-bug-invalid-email.png)

### 3. BUG-FR01-03: Cho phép đăng ký trùng email đã tồn tại và chuyển thẳng sang `/login`
- **Chức năng / Test Case:** FR-01 / `TC13`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Dữ liệu đầu vào:** Email đã tồn tại trong hệ thống (`test@eshop.com`), Mật khẩu hợp lệ.
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập email đã tồn tại `test@eshop.com` và mật khẩu hợp lệ.
  3. Nhấn nút `Đăng Ký`.
- **Kết quả mong đợi:** Hệ thống từ chối đăng ký email trùng lặp (HTTP `400`/`409`) và hiển thị thông báo lỗi email đã được sử dụng.
- **Kết quả thực tế:** API `POST /api/register` trả về HTTP `200` và tạo tài khoản trùng lặp; giao diện **không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang `/login`**. Ảnh chụp ghi nhận trạng thái form `/register` với email `test@eshop.com` ngay trước khi nhấn `Đăng Ký`.
- **Ảnh chụp:** [fr01-bug-duplicate-email.png](../screenshots/bugs/fr01-bug-duplicate-email.png)

### 4. BUG-FR09-01: Mã giảm giá theo phần trăm (`SAVE10`) tính sai làm tổng tiền tăng gấp 10 lần
- **Chức năng / Test Case:** FR-09 / `TC04`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Storefront (`http://localhost:5173/cart`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Giỏ hàng tổng `1,000,000 ₫`, mã giảm giá `SAVE10` (`10%`).
- **Các bước tái hiện:**
  1. Thêm sản phẩm vào giỏ hàng sao cho tổng tạm tính đạt `1,000,000 ₫`.
  2. Nhập mã `SAVE10` vào ô mã giảm giá và nhấn áp dụng.
- **Kết quả mong đợi:** Hệ thống giảm `10%` (`100,000 ₫`), tổng tiền sau giảm là `900,000 ₫`.
- **Kết quả thực tế:** Hệ thống hiển thị số tiền giảm là `-9,000,000 ₫` và đẩy tổng tiền thanh toán tăng vọt từ `1,000,000 ₫` lên `10,000,000 ₫`.
- **Ảnh chụp:** [Chromium](../screenshots/bugs/fr09-bug-percent-formula-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-percent-formula-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-percent-formula-webkit.png)

### 5. BUG-FR09-02: Từ chối mã `BIGBUY` khi đơn hàng đạt đúng giá trị tối thiểu `500,000 ₫`
- **Chức năng / Test Case:** FR-09 / `TC11`
- **Mức độ:** Trung bình (Medium)
- **Môi trường:** Web Storefront (`http://localhost:5173/cart`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Giỏ hàng tổng đúng `500,000 ₫`, mã giảm giá `BIGBUY` (điều kiện đơn tối thiểu `500,000 ₫`).
- **Các bước tái hiện:**
  1. Thêm sản phẩm vào giỏ hàng với tổng tạm tính đúng bằng `500,000 ₫`.
  2. Nhập mã `BIGBUY` và nhấn áp dụng.
- **Kết quả mong đợi:** Đơn hàng đạt đúng ngưỡng tối thiểu `500,000 ₫` phải được áp dụng mã `BIGBUY` thành công.
- **Kết quả thực tế:** Hệ thống từ chối áp dụng mã với thông báo chưa đạt giá trị đơn hàng tối thiểu.
- **Ảnh chụp:** [Chromium](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-webkit.png)

### 6. BUG-FR09-03: Từ chối mã `VIP100` khi đơn hàng đạt đúng giá trị tối thiểu `300,000 ₫`
- **Chức năng / Test Case:** FR-09 / `TC12`
- **Mức độ:** Trung bình (Medium)
- **Môi trường:** Web Storefront (`http://localhost:5173/cart`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Giỏ hàng tổng đúng `300,000 ₫`, mã giảm giá `VIP100` (điều kiện đơn tối thiểu `300,000 ₫`).
- **Các bước tái hiện:**
  1. Thêm sản phẩm vào giỏ hàng với tổng tạm tính đúng bằng `300,000 ₫`.
  2. Nhập mã `VIP100` và nhấn áp dụng.
- **Kết quả mong đợi:** Đơn hàng đạt đúng ngưỡng tối thiểu `300,000 ₫` phải được áp dụng mã `VIP100` thành công.
- **Kết quả thực tế:** Hệ thống từ chối áp dụng mã với thông báo chưa đạt giá trị đơn hàng tối thiểu.
- **Ảnh chụp:** [Chromium](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-chromium.png) | [Firefox](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-firefox.png) | [WebKit](../screenshots/bugs/fr09-bug-min-order-boundary-vip100-webkit.png)

### 7. BUG-FR12-01: API quản trị `GET /api/admin/users` cho phép người dùng thường truy cập (HTTP `200`)
- **Chức năng / Test Case:** FR-12 / `TC-FR12-12`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Backend API (`http://localhost:3000/api/admin/users`)
- **Dữ liệu đầu vào:** JWT hợp lệ của tài khoản khách hàng thường (`role: 'customer'`).
- **Các bước tái hiện:**
  1. Đăng nhập bằng tài khoản khách hàng thường để lấy JWT.
  2. Gửi yêu cầu `GET /api/admin/users` kèm header `Authorization: Bearer <customer_jwt>`.
- **Kết quả mong đợi:** Hệ thống từ chối quyền truy cập và trả về HTTP `403 Forbidden`.
- **Kết quả thực tế:** API trả về HTTP `200 OK` cùng toàn bộ danh sách người dùng của hệ thống (lỗ hổng leo thang đặc quyền / thiếu kiểm tra phân quyền vai trò).
- **Ảnh chụp:** [fr12-bug-api-rbac-200.png](../screenshots/bugs/fr12-bug-api-rbac-200.png)

### 8. BUG-FR12-02: Giao diện Admin tải bảng điều khiển khi dùng token của người dùng thường
- **Chức năng / Test Case:** FR-12 / `TC-FR12-13`
- **Mức độ:** Nghiêm trọng (Critical)
- **Môi trường:** Web Admin (`http://localhost:5174`)
- **Dữ liệu đầu vào:** JWT của tài khoản khách hàng thường lưu tại `localStorage.adminToken` trên trình duyệt.
- **Các bước tái hiện:**
  1. Gán JWT của tài khoản khách hàng thường vào `localStorage.adminToken` tại `http://localhost:5174`.
  2. Truy cập trang quản trị `http://localhost:5174/`.
- **Kết quả mong đợi:** Hệ thống phát hiện token không có quyền quản trị, từ chối truy cập và chuyển hướng về trang đăng nhập Admin.
- **Kết quả thực tế:** Giao diện `EShop Admin` hiển thị đầy đủ bảng điều khiển quản trị cho tài khoản khách hàng thường.
- **Ảnh chụp:** [fr12-bug-user-token-admin-ui.png](../screenshots/bugs/fr12-bug-user-token-admin-ui.png)

---

## Minh Chứng Trang GitHub Issues (`KTPM2026/HW04`)

Toàn bộ 8 lỗi trên đã được báo cáo công khai lên trang GitHub Issues tại [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (`#11`–`#18`):
- **Danh sách các issue (`#11`–`#18`):** [github-issues-list.png](../screenshots/github-issues/github-issues-list.png)
- **Chi tiết issue `#18` kèm ảnh minh họa:** [github-issue-18-detail.png](../screenshots/github-issues/github-issue-18-detail.png)
