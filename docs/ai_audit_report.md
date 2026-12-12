# Báo Cáo Kiểm Toán AI (AI Audit Report - 5-section Template per Artifact)

**Faculty of Information Technology (FIT) - Ho Chi Minh City University of Science (HCMUS)**  
**CS423 / CSC13003 - Software Testing (AI-augmented - 2026)**  
**AI POLICY - TEMPLATES - 2026 v1.0**

Phụ lục bắt buộc cho mọi bài tập có sử dụng AI (HW#01–HW#06 và Seminar).

> Adapted from Med Kharbach, PhD (2026) - *AI Use Policy Templates for Higher Education*. CC BY-NC-SA 4.0. This adaptation is prepared for FIT@HCMUS - CS423 / CSC13003 Software Testing course.

---

## 1. Thông Tin Sinh Viên (Student Information)

| Trường thông tin (Field) | Giá trị (Value) |
| :--- | :--- |
| **Họ và tên sinh viên (Student name):** | Lê Chí Hoàng Long |
| **Mã số sinh viên (Student ID):** | 23120294 |
| **Lớp / Khóa (Class / Cohort):** | CQ23/31 |
| **Mã bài tập (Assignment ID):** | HW04-AI |
| **Ngày thực hiện (Assignment date):** | 2026-12-11 |
| **Công cụ AI sử dụng (AI tool(s) used):** | Antigravity / Gemini AI |
| **Có sử dụng công cụ AI không?:** | `[x]` Có (Yes) &nbsp;&nbsp; `[ ]` Không (No) |

---

## 2. Hướng Dẫn & Quy Cách Kiểm Toán (Instructions)

- Mỗi artifact do AI tạo (dữ liệu kiểm thử JSON, kịch bản Playwright, cấu hình, Agent Skill, báo cáo lỗi) được ghi nhận thành một dòng riêng biệt.
- Ghi nhận nguyên văn câu lệnh (prompt), tên công cụ AI và mốc thời gian thực hiện.
- Tóm tắt đầu ra thực tế của AI (AI Output) và gắn nhãn đánh giá: `VALID` / `INVALID` / `INCOMPLETE`.
- Lập luận đánh giá (Reasoning) đối chiếu trực tiếp với giáo trình ISTQB Foundation Level (ISTQB FL) hoặc đặc tả kỹ thuật.
- Trình bày rõ phần chỉnh sửa của sinh viên (Student Fix) để bảo đảm chất lượng và trách nhiệm học thuật.

---

## 3. Bảng Kiểm Toán 10 Artifacts (Audit Table - One Row per Artifact)

| (1) Prompt + Công cụ AI | (2) Đầu ra của AI | (3) Đánh giá | (4) Lập luận đối chiếu (ISTQB) | (5) Chỉnh sửa của sinh viên |
| :--- | :--- | :---: | :--- | :--- |
| **Artifact #1**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:24 11/12/2026<br>**Prompt:** "Cấu hình `playwright.config.ts` với 3 trình duyệt chromium, firefox, webkit, HTML reporter hiển thị `Run by: STUDENT_ID \| Timestamp`." | Sinh `playwright.config.ts` với 3 project và metadata trong HTML reporter. | **INCOMPLETE** | Cấu hình thiếu xử lý `HTTP_PROXY` và cổng bị chặn trên Firefox (`5173`, `5174`, `3000`). Theo ISTQB FL §5.4 (Test Environment Configuration), môi trường thực thi phải đảm bảo kết nối ổn định trên mọi cấu hình đích. | Bổ sung `NO_PROXY=localhost,127.0.0.1` và `firefoxUserPrefs` (`network.security.ports.banned.override`, `network.proxy.type: 0`), đồng thời đặt mặc định `STUDENT_ID = '23120294'`. |
| **Artifact #2**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:28 11/12/2026<br>**Prompt:** "Thiết kế `data/fr01-register.json` (>=12 ca positive, negative, edge) cho FR-01 Đăng ký tài khoản trên eshop-sut." | Sinh 14 test case trong `fr01-register.json` bao phủ đăng ký hợp lệ, thiếu trường, sai mật khẩu, email trùng. | **INCOMPLETE** | Theo ISTQB FL §4.2 (Equivalence Partitioning & Boundary Value Analysis), dữ liệu email tĩnh gây xung đột trạng thái khi chạy lặp lại qua 3 trình duyệt. | Bổ sung trường `emailPrefix` để sinh email động duy nhất theo từng trình duyệt, tách riêng ca kiểm tra lỗi SUT (`TC11`–`TC13`). |
| **Artifact #3**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:35 11/12/2026<br>**Prompt:** "Viết `tests/fr01-register.spec.ts` đọc dữ liệu từ `fr01-register.json` với `getByLabel()` và link Đăng nhập." | Sinh script dùng `getByLabel('Email')` và `page.getByRole('link', { name: 'Đăng nhập' })`. | **INVALID** | Vi phạm nguyên tắc định vị chính xác DOM (ISTQB FL §6.2 Test Automation): `Register.jsx` không có `htmlFor`/`id` và trang có 2 link `Đăng nhập` gây lỗi strict-mode ở `TC03`. | Sửa selector thành `form div:has(> label:text-is("...")) input` và giới hạn phạm vi `page.getByRole('main').getByRole('link', { name: 'Đăng nhập' })`. |
| **Artifact #4**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:42 11/12/2026<br>**Prompt:** "Bổ sung 6 mẫu assertion và tự động chụp ảnh lỗi SUT vào `screenshots/bugs/` cho FR-01." | Thêm `toBeVisible`, `toContainText`, `toHaveURL`, `toHaveAttribute`, `toHaveValue`, kiểm tra HTTP status và lưu ảnh khi fail `TC11`–`TC13`. | **VALID** | Đáp ứng đầy đủ kiểm tra đa tầng (UI + URL + HTTP status) theo ISTQB FL §4.1 & §6.2, phân tách rõ lỗi script và lỗi SUT. | Chấp nhận nguyên bản sau khi kiểm chứng chạy qua 3 trình duyệt (11 pass / 3 SUT-bug fail mỗi trình duyệt). |
| **Artifact #5**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:50 11/12/2026<br>**Prompt:** "Thiết kế `data/fr09-coupons.json` (>=12 ca) cho FR-09 Mã giảm giá (hợp lệ, hết hạn, đơn tối thiểu, giới hạn lượt)." | Sinh 14 ca trong `fr09-coupons.json` gồm `SAVE10`, `BIGBUY`, `VIP100`, mã hết hạn, mã không tồn tại. | **VALID** | Áp dụng đúng Phân vùng tương đương & Giá trị biên (ISTQB FL §4.2–4.3) cho ngưỡng `min_order_amount` (`500,000` và `300,000`). | Chấp nhận nguyên bản; phát hiện thành công 2 lỗi biên (`TC11`, `TC12`) và 1 lỗi công thức `%` (`TC04`). |
| **Artifact #6**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 14:58 11/12/2026<br>**Prompt:** "Viết `tests/fr09-coupons.spec.ts` kiểm tra đăng ký user mới (201), điều hướng trang chủ và chụp ảnh lỗi sau `waitForTimeout(200)`." | Kiểm tra `regRes.status() === 201`, dùng `page.goto('/')` và `page.waitForTimeout(200)` trước khi chụp ảnh. | **INVALID** | Theo ISTQB FL §6.2, chờ cứng (`waitForTimeout`) gây flaky test; ngoài ra `/api/register` trả `200` (không phải `201`) và `goto('/')` làm mất state `AuthContext` ở `TC14`. | Sửa thành `expect(regRes.status()).toBe(200)`, điều hướng SPA qua nút `"Quay lại trang chủ"`, thay chờ cứng bằng `expect(successBox.or(errorMsg)).toBeVisible()`, và dùng regex `[.,]` cho tiền tệ. |
| **Artifact #7**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 15:08 11/12/2026<br>**Prompt:** "Thiết kế `data/fr12-access-control.json` (>=12 ca) cho FR-12 Kiểm soát truy cập (Admin & User)." | Sinh 14 ca kiểm tra chuyển hướng chưa đăng nhập, user thường gọi API/UI admin, và đăng nhập sai mật khẩu dùng `admin@eshop.com`. | **INCOMPLETE** | Thiếu cô lập dữ liệu kiểm thử (ISTQB FL §5.4): dùng `admin@eshop.com` cho test âm tính làm tăng `login_attempts` và khóa tài khoản admin dùng chung cho các test sau. | Đổi ca `TC-FR12-05` sang `nonexistent_admin@eshop.com` để bảo toàn trạng thái tài khoản `admin@eshop.com`. |
| **Artifact #8**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 15:16 11/12/2026<br>**Prompt:** "Viết `tests/fr12-access-control.spec.ts` đăng nhập user trên storefront `/login` bằng `input[type=\"email\"]` và nút 'Đăng nhập'." | Sinh hàm `web_user_login` tìm `input[type="email"]` và nút `'Đăng nhập'`. | **INVALID** | Suy đoán DOM không khớp mã nguồn `Login.jsx` (ISTQB FL §6.2): cả 2 ô thực tế đều là `type="text"` (`Username` / `Mật khẩu`) và nút bấm là `'Sign In'`, gây timeout ở `TC-FR12-11`. | Kiểm tra `Login.jsx` và sửa selector theo nhãn label thực tế cùng nút `getByRole('button', { name: 'Sign In' })`; chuẩn hóa `TC-FR12-14` kiểm tra `"Vui lòng đăng nhập"` khi chưa đăng nhập. |
| **Artifact #9**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 15:28 11/12/2026<br>**Prompt:** "Tạo Agent Skill `hw04-playwright-automation/SKILL.md` chuẩn hóa quy trình data-driven đa trình duyệt." | Sinh `SKILL.md` gồm 6 bước: kiểm tra SUT trước, tách JSON, viết spec >=3 assertion patterns, cấu hình 3 trình duyệt, human review, báo cáo lỗi. | **VALID** | Phản ánh đúng quy trình kiểm thử có cấu trúc và quản lý rủi ro tự động hóa theo ISTQB FL §6.1–6.2. | Chấp nhận và lưu tại `skill/hw04-playwright-automation/SKILL.md`. |
| **Artifact #10**<br>**Tool:** Antigravity / Gemini AI<br>**Time:** 22:42 11/12/2026<br>**Prompt:** "Tổng hợp báo cáo lỗi `bug_report.md` từ kết quả chạy 3 trình duyệt (126 lượt chạy)." | Tổng hợp 8 lỗi SUT (`BUG-FR01-01..03`, `BUG-FR09-01..03`, `BUG-FR12-01..02`) kèm bước tái hiện và link ảnh chụp. | **VALID** | Đáp ứng chuẩn báo cáo khiếm khuyết (ISTQB FL §5.5 Defect Management: ID, mức độ, bước tái hiện, kết quả mong đợi/thực tế, bằng chứng). | Đối chiếu lại toàn bộ ảnh minh chứng và xác nhận đúng 8 lỗi thực tế (102 pass / 24 fail). |

---

## 4. Bảng Tổng Hợp Độ Chính Xác Của AI (Summary of AI Accuracy)

| Chỉ số (Metric) | Số lượng (Count) | Tỷ lệ (Percentage) |
| :--- | :---: | :---: |
| Tổng số artifact do AI tạo được kiểm toán (Total audited) | 10 | 100% |
| `VALID` (Chính xác, chấp nhận nguyên bản) | 4 | 40% |
| `INVALID` (Sai, phải sửa / loại bỏ phần lỗi) | 3 | 30% |
| `INCOMPLETE` (Cần bổ sung / chỉnh sửa mới đạt) | 3 | 30% |

---

## 5. Kết Luận & Phê Bình AI (Conclusion & AI Critique - 200–300 Từ)

Trong quá trình hợp tác với AI để xây dựng bộ kiểm thử tự động cho hệ thống EShop, AI thể hiện thế mạnh rõ rệt ở khả năng tạo nhanh khung kịch bản theo hướng tách biệt dữ liệu và thiết lập cấu hình chạy đa trình duyệt. Tuy nhiên, qua kiểm toán thực tế, AI bộc lộ ba điểm yếu lặp lại. Thứ nhất, khi thiếu thông tin chi tiết về giao diện và phản hồi của hệ thống, AI thường tự suy đoán tên trường nhập liệu, nhãn nút bấm và mã phản hồi theo thói quen phổ biến thay vì bám sát hành vi thực tế, khiến nhiều kịch bản thất bại ngay ở bước định vị phần tử. Thứ hai, AI đánh giá thấp sự phụ thuộc trạng thái dữ liệu giữa các lượt chạy liên tiếp: việc tái sử dụng dữ liệu tĩnh hoặc dùng chung tài khoản quản trị cho các ca kiểm thử âm tính dễ gây trùng lặp và khóa tài khoản dây chuyền. Thứ ba, AI hay dùng cơ chế chờ cố định thiếu ổn định và bỏ qua khác biệt về cấu hình mạng trên Firefox hay định dạng tiền tệ trên WebKit. Nguyên nhân cốt lõi là mô hình ngôn ngữ sinh nội dung theo xác suất chứ không trực tiếp vận hành ứng dụng thật. Nguyên tắc quan trọng nhất tôi rút ra là luôn kiểm chứng trên hệ thống thực tế, cô lập dữ liệu kiểm thử và rà soát thủ công mọi ca thất bại để phân biệt rõ lỗi kịch bản với lỗi phần mềm.

---

## 6. Tuyên Bố Bắt Buộc (Mandatory Disclosure)

> "I use AI tools for the following tasks, specifically generating initial test data (JSON), Playwright test scripts, multi-browser configuration, the reusable Agent Skill, and initial report drafts using Antigravity / Gemini AI. Các bộ dữ liệu kiểm thử, kịch bản kiểm thử Playwright, cấu hình đa trình duyệt, Agent Skill và các báo cáo ban đầu được tạo với sự hỗ trợ của Antigravity / Gemini AI; tôi đã trực tiếp rà soát hệ thống eshop-sut, sửa các lỗi định vị giao diện, mã phản hồi, cơ chế chờ không ổn định và cô lập dữ liệu tài khoản dùng chung, đồng thời bổ sung các kiểm chứng đa trình duyệt và đối chiếu toàn bộ 126 lượt chạy thực tế. Báo cáo Kiểm toán AI chi tiết được đính kèm đầy đủ như Phụ lục bắt buộc. Tôi xác nhận không sử dụng AI để làm giả bất kỳ bằng chứng thực thi nào thuộc danh mục bị cấm."

### Chữ Ký Xác Nhận (Signature)

| Thông tin xác nhận | Chi tiết |
| :--- | :--- |
| **Họ và tên sinh viên (Student name):** | Lê Chí Hoàng Long |
| **Mã số sinh viên (Student ID):** | 23120294 |
| **Lớp / Khóa (Class / Cohort):** | CQ23/31 |
| **Môn học (Course):** | CS423 / CSC13003 - Kiểm thử phần mềm (Software Testing) |
| **Giảng viên hướng dẫn (Instructor):** | TS. Lâm Quang Vũ / TS. Trần Duy Hoàng / ThS. Trần Thị Bích Hạnh / ThS. Trương Phước Lộc / ThS. Hồ Tuấn Thanh |
| **Ngày ký (Date):** | 2026-12-11 |
| **Chữ ký (Signature):** | Lê Chí Hoàng Long |
