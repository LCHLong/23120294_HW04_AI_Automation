# Kịch bản Video Demo Task 2 (Tiếng Việt – Thời lượng >= 5 phút)

> **Lưu ý quay video (Anti-AI-Cheat Constraints):**
> - Giọng thuyết minh thật bằng **tiếng Việt**, thời lượng **>= 5 phút**.
> - Mở terminal chạy lệnh `whoami` và `hostname` (hoặc bật face-cam) để xác minh danh tính tác giả.
> - Đăng tải lên YouTube ở chế độ **Unlisted** và dán link vào `README.md` trước khi nộp.

---

## Phần 1: Giới thiệu & Xác minh danh tính (0:00 – 0:45)
- **Thao tác màn hình:** Mở terminal trong thư mục `hw04-automation/`. Chạy lệnh:
  ```bash
  whoami
  hostname
  ```
- **Lời thoại:**
  > "Xin chào thầy/cô và các bạn. Mình là Lê Chí Hoàng Long, MSSV 23120294. Đây là video demo bài tập HW04 – Automation Testing cho hệ thống EShop SUT. Trước hết, mình xin chạy lệnh `whoami` và `hostname` trên terminal để xác nhận môi trường thực thi thực tế trên máy của mình."

## Phần 2: Tổng quan kiến trúc & Agent Skill (0:45 – 1:45)
- **Thao tác màn hình:** Mở cấu trúc thư mục `hw04-automation/`, mở file `.agents/skills/hw04-playwright-automation/SKILL.md`, `playwright.config.ts`, và các file dữ liệu trong `data/`.
- **Lời thoại:**
  > "Trong bài làm này, mình chọn tự động hóa 3 chức năng từ 3 pool: FR-01 (Đăng ký tài khoản) ở Pool A, FR-09 (Mã giảm giá) ở Pool B, và FR-12 (Kiểm soát truy cập / phân quyền Admin) ở Pool C.
  > Để tái sử dụng quy trình kiểm thử, mình đã xây dựng một Agent Skill tại `.agents/skills/hw04-playwright-automation/SKILL.md`. Skill này chuẩn hóa quy trình: đọc mã nguồn SUT trước để lấy selector chính xác, tách toàn bộ dữ liệu test ra file JSON riêng (`data/fr01-register.json`, `data/fr09-coupons.json`, `data/fr12-access-control.json`) thay vì hardcode trong code, và chạy trên 3 trình duyệt Chromium, Firefox, WebKit."
  > *(Chỉ vào `playwright.config.ts`)*: "Trong `playwright.config.ts`, mình cấu hình 3 project trình duyệt và thiết lập HTML reporter hiển thị rõ thông tin `Run by: STUDENT_ID` kèm ISO timestamp."

## Phần 3: Trình bày ít nhất 1 lỗi AI tạo ra và cách con người sửa (Human Review) (1:45 – 3:00)
- **Thao tác màn hình:** Mở file `tests/fr12-access-control.spec.ts` (hoặc `tests/fr01-register.spec.ts`), chỉ vào đoạn code đã được chỉnh sửa sau khi review.
- **Lời thoại:**
  > "Một điểm quan trọng trong quá trình làm bài là Human Review các script do AI sinh ra. Ví dụ ở `fr12-access-control.spec.ts` (case `TC-FR12-11`), ban đầu AI tự suy đoán trang đăng nhập `/login` dùng `input[type=\"email\"]` và nút `'Đăng nhập'`, khiến test bị timeout. Sau khi mình kiểm tra trực tiếp file `eshop-sut/frontend-web/src/pages/Login.jsx`, mình phát hiện trang này thực tế dùng `type=\"text\"` với nhãn `Username` và nút `'Sign In'`. Ngoài ra, ở `TC-FR12-05`, AI dùng `admin@eshop.com` để test sai mật khẩu làm kích hoạt cơ chế khóa tài khoản của backend, ảnh hưởng các test sau. Mình đã sửa lại selector theo label thực tế và đổi tài khoản test âm tính sang `nonexistent_admin@eshop.com`, giúp bộ test chạy ổn định trên cả 3 trình duyệt."

## Phần 4: Chạy Playwright End-to-End đa trình duyệt (3:00 – 4:30)
- **Thao tác màn hình:** Kiểm tra các server `eshop-sut` đang chạy (backend cổng 3000, web cổng 5173, admin cổng 5174). Chạy lệnh:
  ```bash
  STUDENT_ID=23120294 npx playwright test
  ```
- **Lời thoại:**
  > "Bây giờ mình sẽ chạy toàn bộ bộ test Playwright cho một feature (hoặc toàn bộ suite) trên cả 3 trình duyệt Chromium, Firefox và WebKit. Như mọi người thấy trên terminal, các test case được nạp tự động từ file JSON và thực thi lần lượt trên từng trình duyệt..."
  > *(Chờ test chạy xong, đọc kết quả pass/fail hiển thị trên terminal).*

## Phần 5: Kiểm tra HTML Report & Bug Report (4:30 – 5:30+)
- **Thao tác màn hình:** Mở Playwright HTML Report (`npx playwright show-report`), chỉ vào dòng `Run by: ... | Timestamp: ...`, lọc kết quả theo từng trình duyệt, và mở `docs/bug_report.md` cùng ảnh chụp lỗi trong `screenshots/bugs/` (nếu có).
- **Lời thoại:**
  > "Sau khi chạy xong, mình mở Playwright HTML Report. Ở phần đầu báo cáo, chúng ta thấy rõ metadata `Run by: 23120294` và thời gian chạy theo chuẩn ISO. Mình cũng có thể xem chi tiết từng test case trên Chromium, Firefox, và WebKit, kèm các assertion patterns như kiểm tra URL, nội dung văn bản, trạng thái hiển thị, và số lượng phần tử.
  > Với các lỗi thực tế phát hiện trên SUT, mình đã ghi nhận đầy đủ trong `docs/bug_report.md` kèm ảnh chụp màn hình.
  > Cảm ơn thầy/cô và các bạn đã theo dõi video demo!"
