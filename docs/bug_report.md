# HW04 - Báo Cáo Lỗi Hệ Thống (Bug Report - EShop SUT)

- **Sinh viên thực hiện:** Lê Chí Hoàng Long
- **MSSV:** `23120294`
- **Lớp:** CQ23/31
- **Repository GitHub:** [https://github.com/LCHLong/23120294_HW04_AI_Automation](https://github.com/LCHLong/23120294_HW04_AI_Automation)
- **Trang GitHub Issues:** [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (`#11`–`#18`)

Tài liệu này tổng hợp toàn bộ **8 lỗi thực sự** của Hệ thống được kiểm thử (**EShop SUT**) được phát hiện theo góc nhìn kiểm thử hộp đen (black-box) trong quá trình chạy bộ kiểm thử tự động Playwright trên cả 3 trình duyệt (Chromium, Firefox, WebKit) cho 3 chức năng: FR-01 (Đăng ký tài khoản), FR-09 (Mã giảm giá) và FR-12 (Kiểm soát truy cập).

---

## 1. Bảng Tổng Hợp 8 Lỗi Phát Hiện (Nhất Quán Trên 3 Trình Duyệt)

| Mã lỗi | Chức năng / TC | Mức độ | Issue | Mô tả ngắn gọn & Ảnh minh chứng |
| :--- | :--- | :---: | :---: | :--- |
| **BUG-FR01-01** | FR-01 / TC11 | Cao | [#11](https://github.com/KTPM2026/HW04/issues/11) | Từ chối mật khẩu hợp lệ có ký tự đặc biệt `!` (`Test1234!`) với lỗi `"Mật khẩu quá yếu!..."` **Ảnh:** `fr01-bug-password-regex.png` |
| **BUG-FR01-02** | FR-01 / TC12 | Cao | [#12](https://github.com/KTPM2026/HW04/issues/12) | Chấp nhận chuỗi không phải email (`not-an-email-format`, HTTP 200), không báo lỗi và chuyển sang `/login` **Ảnh:** `fr01-bug-invalid-email.png` |
| **BUG-FR01-03** | FR-01 / TC13 | Nghiêm trọng | [#13](https://github.com/KTPM2026/HW04/issues/13) | Cho phép đăng ký trùng email đã tồn tại (`test@eshop.com`, HTTP 200) và chuyển sang `/login` **Ảnh:** `fr01-bug-duplicate-email.png` |
| **BUG-FR09-01** | FR-09 / TC04 | Nghiêm trọng | [#14](https://github.com/KTPM2026/HW04/issues/14) | Áp dụng mã `SAVE10` (10%) cho đơn `1,000,000 ₫` ra tiền giảm `-9,000,000 ₫`, tổng tăng lên `10,000,000 ₫` **Ảnh:** `fr09-bug-percent-formula-*.png` |
| **BUG-FR09-02** | FR-09 / TC11 | Trung bình | [#15](https://github.com/KTPM2026/HW04/issues/15) | Đơn hàng đúng bằng ngưỡng tối thiểu `500,000 ₫` bị từ chối khi áp dụng mã `BIGBUY` **Ảnh:** `fr09-bug-min-order-boundary-bigbuy-*.png` |
| **BUG-FR09-03** | FR-09 / TC12 | Trung bình | [#16](https://github.com/KTPM2026/HW04/issues/16) | Đơn hàng đúng bằng ngưỡng tối thiểu `300,000 ₫` bị từ chối khi áp dụng mã `VIP100` **Ảnh:** `fr09-bug-min-order-boundary-vip100-*.png` |
| **BUG-FR12-01** | FR-12 / TC-FR12-12 | Nghiêm trọng | [#17](https://github.com/KTPM2026/HW04/issues/17) | API `GET /api/admin/users` trả HTTP 200 OK kèm danh sách người dùng cho token khách hàng thường thay vì 403 **Ảnh:** `fr12-bug-api-rbac-200.png` |
| **BUG-FR12-02** | FR-12 / TC-FR12-13 | Nghiêm trọng | [#18](https://github.com/KTPM2026/HW04/issues/18) | Giao diện Admin tải toàn bộ bảng điều khiển EShop Admin khi dùng token khách hàng thường **Ảnh:** `fr12-bug-user-token-admin-ui.png` |

---

## 2. Chi Tiết Các Lỗi (Kiểm Thử Hộp Đen)

### 2.1. BUG-FR01-01: Mật khẩu hợp lệ chứa ký tự đặc biệt (`!`) bị từ chối với lỗi `"Mật khẩu quá yếu!..."`

- **Chức năng / Test Case:** FR-01 / TC11
- **Mức độ:** Cao (High)
- **GitHub Issue:** [#11](https://github.com/KTPM2026/HW04/issues/11)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`http://localhost:3000`)
- **Dữ liệu đầu vào:** Email hợp lệ, Họ tên hợp lệ, Mật khẩu `Test1234!` (8+ ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt `!`).
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Điền đầy đủ email, họ tên và nhập mật khẩu `Test1234!`.
  3. Nhấn nút **Đăng Ký**.
- **Kết quả mong đợi:** Mật khẩu `Test1234!` đáp ứng đầy đủ yêu cầu mật khẩu mạnh theo hướng dẫn UI và hệ thống cho phép đăng ký thành công.
- **Kết quả thực tế:** Hệ thống từ chối đăng ký và hiển thị thông báo lỗi màu đỏ `"Mật khẩu quá yếu!..."` dù mật khẩu đã có ký tự đặc biệt `!` (chỉ chấp nhận khi nhập khoảng trắng thay vì ký tự đặc biệt).
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr01-bug-password-regex.png`

---

### 2.2. BUG-FR01-02: Chấp nhận định dạng email không hợp lệ và chuyển thẳng sang `/login`

- **Chức năng / Test Case:** FR-01 / TC12
- **Mức độ:** Cao (High)
- **GitHub Issue:** [#12](https://github.com/KTPM2026/HW04/issues/12)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Dữ liệu đầu vào:** Email `not-an-email-format`, Mật khẩu hợp lệ.
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập `not-an-email-format` vào ô Email và nhập mật khẩu hợp lệ.
  3. Nhấn nút **Đăng Ký**.
- **Kết quả mong đợi:** Hệ thống từ chối định dạng email không hợp lệ, hiển thị thông báo lỗi trên giao diện và API trả mã lỗi HTTP 4xx.
- **Kết quả thực tế:** API `POST /api/register` chấp nhận chuỗi `not-an-email-format` với mã HTTP 200; giao diện không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang trang `/login`.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr01-bug-invalid-email.png`

---

### 2.3. BUG-FR01-03: Cho phép đăng ký trùng email đã tồn tại và chuyển thẳng sang `/login`

- **Chức năng / Test Case:** FR-01 / TC13
- **Mức độ:** Nghiêm trọng (Critical)
- **GitHub Issue:** [#13](https://github.com/KTPM2026/HW04/issues/13)
- **Môi trường:** Web Storefront (`http://localhost:5173/register`), Backend (`POST /api/register`)
- **Dữ liệu đầu vào:** Email đã tồn tại trong hệ thống (`test@eshop.com`), Mật khẩu hợp lệ.
- **Các bước tái hiện:**
  1. Truy cập trang `/register`.
  2. Nhập email đã tồn tại `test@eshop.com` và mật khẩu hợp lệ.
  3. Nhấn nút **Đăng Ký**.
- **Kết quả mong đợi:** Hệ thống từ chối đăng ký email trùng lặp (HTTP 400/409) và hiển thị thông báo lỗi email đã được sử dụng.
- **Kết quả thực tế:** API `POST /api/register` trả về HTTP 200 và tạo tài khoản trùng lặp; giao diện không hiển thị bất kỳ thông báo lỗi nào và chuyển thẳng sang trang `/login`.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr01-bug-duplicate-email.png`

---

### 2.4. BUG-FR09-01: Mã giảm giá theo phần trăm (`SAVE10`) tính sai làm tổng tiền tăng gấp 10 lần

- **Chức năng / Test Case:** FR-09 / TC04
- **Mức độ:** Nghiêm trọng (Critical)
- **GitHub Issue:** [#14](https://github.com/KTPM2026/HW04/issues/14)
- **Môi trường:** Web Storefront (`http://localhost:5173/checkout`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Đơn hàng tổng `1,000,000 ₫`, mã giảm giá `SAVE10` (10%).
- **Các bước tái hiện:**
  1. Thêm sản phẩm vào giỏ, đi tới trang `/checkout` với tổng đơn `1,000,000 ₫`.
  2. Nhập mã `SAVE10` và nhấn **Áp dụng**.
- **Kết quả mong đợi:** Hệ thống giảm 10% (`100,000 ₫`), tổng tiền thanh toán sau giảm là `900,000 ₫`.
- **Kết quả thực tế:** Hệ thống hiển thị số tiền tiết kiệm là `-9,000,000 ₫` và đẩy tổng tiền thanh toán tăng vọt từ `1,000,000 ₫` lên `10,000,000 ₫`.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr09-bug-percent-formula-{chromium,firefox,webkit}.png`

---

### 2.5. BUG-FR09-02: Từ chối mã `BIGBUY` khi đơn hàng đạt đúng giá trị tối thiểu `500,000 ₫`

- **Chức năng / Test Case:** FR-09 / TC11
- **Mức độ:** Trung bình (Medium)
- **GitHub Issue:** [#15](https://github.com/KTPM2026/HW04/issues/15)
- **Môi trường:** Web Storefront (`http://localhost:5173/checkout`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Đơn hàng tổng đúng `500,000 ₫`, mã giảm giá `BIGBUY` (ngưỡng tối thiểu `500,000 ₫`).
- **Các bước tái hiện:**
  1. Đi tới trang `/checkout` với tổng tiền đúng bằng `500,000 ₫`.
  2. Nhập mã `BIGBUY` và nhấn **Áp dụng**.
- **Kết quả mong đợi:** Đơn hàng đạt đúng ngưỡng tối thiểu `500,000 ₫` phải được áp dụng mã `BIGBUY` thành công (giảm `50,000 ₫`, còn `450,000 ₫`).
- **Kết quả thực tế:** Hệ thống từ chối áp dụng mã với thông báo `"Đơn hàng chưa đủ giá trị tối thiểu 500,000 ₫ để áp dụng mã này"`.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr09-bug-min-order-boundary-bigbuy-{chromium,firefox,webkit}.png`

---

### 2.6. BUG-FR09-03: Từ chối mã `VIP100` khi đơn hàng đạt đúng giá trị tối thiểu `300,000 ₫`

- **Chức năng / Test Case:** FR-09 / TC12
- **Mức độ:** Trung bình (Medium)
- **GitHub Issue:** [#16](https://github.com/KTPM2026/HW04/issues/16)
- **Môi trường:** Web Storefront (`http://localhost:5173/checkout`), Backend (`POST /api/apply-coupon`)
- **Dữ liệu đầu vào:** Đơn hàng tổng đúng `300,000 ₫`, mã giảm giá `VIP100` (ngưỡng tối thiểu `300,000 ₫`).
- **Các bước tái hiện:**
  1. Đi tới trang `/checkout` với tổng tiền đúng bằng `300,000 ₫`.
  2. Nhập mã `VIP100` và nhấn **Áp dụng**.
- **Kết quả mong đợi:** Đơn hàng đạt đúng ngưỡng tối thiểu `300,000 ₫` phải được áp dụng mã `VIP100` thành công (giảm `100,000 ₫`, còn `200,000 ₫`).
- **Kết quả thực tế:** Hệ thống từ chối áp dụng mã với thông báo `"Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này"`.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr09-bug-min-order-boundary-vip100-{chromium,firefox,webkit}.png`

---

### 2.7. BUG-FR12-01: API quản trị `GET /api/admin/users` cho phép người dùng thường truy cập (HTTP 200)

- **Chức năng / Test Case:** FR-12 / TC-FR12-12
- **Mức độ:** Nghiêm trọng (Critical)
- **GitHub Issue:** [#17](https://github.com/KTPM2026/HW04/issues/17)
- **Môi trường:** Backend API (`http://localhost:3000/api/admin/users`)
- **Dữ liệu đầu vào:** JWT hợp lệ của tài khoản khách hàng thường (`test@eshop.com`, `role: user`).
- **Các bước tái hiện:**
  1. Đăng nhập bằng tài khoản khách hàng thường để lấy JWT.
  2. Gửi yêu cầu `GET /api/admin/users` kèm header `Authorization: Bearer <user_jwt>`.
- **Kết quả mong đợi:** Hệ thống từ chối quyền truy cập và trả về HTTP `403 Forbidden`.
- **Kết quả thực tế:** API trả về HTTP `200 OK` kèm toàn bộ danh sách người dùng của hệ thống (lỗ hổng leo thang đặc quyền / thiếu kiểm tra vai trò RBAC).
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr12-bug-api-rbac-200.png`

---

### 2.8. BUG-FR12-02: Giao diện Admin tải bảng điều khiển khi dùng token của người dùng thường

- **Chức năng / Test Case:** FR-12 / TC-FR12-13
- **Mức độ:** Nghiêm trọng (Critical)
- **GitHub Issue:** [#18](https://github.com/KTPM2026/HW04/issues/18)
- **Môi trường:** Web Admin (`http://localhost:5174`)
- **Dữ liệu đầu vào:** JWT của tài khoản khách hàng thường lưu tại `localStorage.adminToken` trên trình duyệt.
- **Các bước tái hiện:**
  1. Gán JWT của tài khoản khách hàng thường vào `localStorage.adminToken` tại `http://localhost:5174`.
  2. Tải lại trang quản trị `http://localhost:5174/`.
- **Kết quả mong đợi:** Hệ thống phát hiện token không có quyền quản trị, từ chối truy cập và giữ ở màn hình Admin Login.
- **Kết quả thực tế:** Giao diện EShop Admin hiển thị đầy đủ bảng điều khiển quản trị cho tài khoản khách hàng thường.
- **Ảnh chụp minh chứng:** `screenshots/bugs/fr12-bug-user-token-admin-ui.png`

---

## 3. Minh Chứng Trang GitHub Issues (`KTPM2026/HW04`)

Toàn bộ 8 lỗi trên đã được báo cáo công khai lên trang GitHub Issues tại [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (Issues `#11`–`#18`):

- **Danh sách các issue (`#11`–`#18`):** `screenshots/github-issues/github-issues-list.png`
