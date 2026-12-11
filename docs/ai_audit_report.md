# FIT@HCMUS – CS423 / CSC13003 – Kiểm Thử Phần Mềm (2026)
# Báo Cáo Kiểm Toán AI (AI Audit Report — Mẫu 6 Phần theo AI-02)

---

## 1. Thông Tin Sinh Viên

| Trường thông tin | Giá trị |
|---|---|
| **Họ và tên sinh viên:** | Long |
| **Mã số sinh viên (MSSV):** | `23120294` |
| **Lớp / Khóa:** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Mã bài tập:** | `HW04-AI` |
| **Ngày thực hiện:** | `2026-12-11` |
| **Công cụ AI sử dụng:** | `[x] Có` — Antigravity / Gemini AI Coding Assistant + Playwright (`@playwright/test`) |

---

## 2. Hướng Dẫn Kiểm Toán (Theo mẫu AI-02)
- Mỗi artifact do AI tạo ra được ghi thành một dòng gồm nguyên văn prompt/thời gian, đầu ra của AI, đánh giá (`VALID` / `INVALID` / `INCOMPLETE`), lập luận đối chiếu chuẩn ISTQB Foundation Level (ISTQB FL), và phần chỉnh sửa thực tế của sinh viên.

---

## 3. Bảng Kiểm Toán 10 Artifacts (Audit Table)

| # | (1) Prompt + Tool | (2) AI Output | (3) Verdict | (4) Reasoning (ISTQB) | (5) Student Fix |
|---|---|---|---|---|---|
| **Artifact #1** | **Tool:** Antigravity AI<br>**Time:** 14:24 11/12/2026<br>**Prompt:** "Cấu hình `playwright.config.ts` với 3 trình duyệt chromium, firefox, webkit, HTML reporter hiển thị `Run by: STUDENT_ID \| Timestamp`." | Sinh `playwright.config.ts` với 3 project và metadata trong HTML reporter. | `INCOMPLETE` | Cấu hình thiếu xử lý `HTTP_PROXY` và cổng bị chặn trên Firefox (`5173`, `5174`, `3000`). Theo ISTQB FL §5.4 (Test Environment Configuration), môi trường thực thi phải đảm bảo kết nối ổn định trên mọi cấu hình đích. | Bổ sung `NO_PROXY=localhost,127.0.0.1` và `firefoxUserPrefs` (`network.security.ports.banned.override`, `network.proxy.type: 0`), đồng thời đặt mặc định `STUDENT_ID = '23120294'`. |
| **Artifact #2** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Thiết kế `data/fr01-register.json` (>=12 ca positive, negative, edge) cho FR-01 Đăng ký tài khoản trên `eshop-sut`." | Sinh 14 test case trong `fr01-register.json` bao phủ đăng ký hợp lệ, thiếu trường, sai mật khẩu, email trùng. | `INCOMPLETE` | Theo ISTQB FL §4.2 (Equivalence Partitioning & Boundary Value Analysis), dữ liệu email tĩnh gây xung đột trạng thái khi chạy lặp lại qua 3 trình duyệt. | Bổ sung trường `emailPrefix` để sinh email động duy nhất theo từng trình duyệt, tách riêng ca kiểm tra lỗi SUT (`TC11`–`TC13`). |
| **Artifact #3** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Viết `tests/fr01-register.spec.ts` đọc dữ liệu từ `fr01-register.json` với `getByLabel()` và link `Đăng nhập`." | Sinh script dùng `getByLabel('Email')` và `page.getByRole('link', { name: 'Đăng nhập' })`. | `INVALID` | Vi phạm nguyên tắc định vị chính xác DOM (ISTQB FL §6.2 Test Automation): `Register.jsx` không có `htmlFor`/`id` và trang có 2 link `Đăng nhập` gây lỗi strict-mode ở `TC03`. | Sửa selector thành `form div:has(> label:text-is("...")) input` và giới hạn phạm vi `page.getByRole('main').getByRole('link', { name: 'Đăng nhập' })`. |
| **Artifact #4** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Bổ sung 6 mẫu assertion và tự động chụp ảnh lỗi SUT vào `screenshots/bugs/` cho FR-01." | Thêm `toBeVisible`, `toContainText`, `toHaveURL`, `toHaveAttribute`, `toHaveValue`, kiểm tra HTTP status và lưu ảnh khi fail `TC11`–`TC13`. | `VALID` | Đáp ứng đầy đủ kiểm tra đa tầng (UI + URL + HTTP status) theo ISTQB FL §4.1 & §6.2, phân tách rõ lỗi script và lỗi SUT. | Chấp nhận nguyên bản sau khi kiểm chứng chạy qua 3 trình duyệt (11 pass / 3 SUT-bug fail mỗi trình duyệt). |
| **Artifact #5** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Thiết kế `data/fr09-coupons.json` (>=12 ca) cho FR-09 Mã giảm giá (hợp lệ, hết hạn, đơn tối thiểu, giới hạn lượt)." | Sinh 14 ca trong `fr09-coupons.json` gồm `SAVE10`, `BIGBUY`, `VIP100`, mã hết hạn, mã không tồn tại. | `VALID` | Áp dụng đúng Phân vùng tương đương & Giá trị biên (ISTQB FL §4.2–4.3) cho ngưỡng `min_order_amount` (`500,000` và `300,000`). | Chấp nhận nguyên bản; phát hiện thành công 2 lỗi biên `>` vs `>=` (`TC11`, `TC12`) và 1 lỗi công thức % (`TC04`). |
| **Artifact #6** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Viết `tests/fr09-coupons.spec.ts` kiểm tra đăng ký user mới (`201`), điều hướng trang chủ và chụp ảnh lỗi sau `waitForTimeout(200)`." | Kiểm tra `regRes.status() === 201`, dùng `page.goto('/')` và `page.waitForTimeout(200)` trước khi chụp ảnh. | `INVALID` | Theo ISTQB FL §6.2, chờ cứng (`waitForTimeout`) gây flaky test; ngoài ra `/api/register` trả `200` (không phải `201`) và `goto('/')` làm mất state `AuthContext` ở `TC14`. | Sửa thành `expect(regRes.status()).toBe(200)`, điều hướng SPA qua nút `"Quay lại trang chủ"`, thay chờ cứng bằng `expect(successBox.or(errorMsg)).toBeVisible()`, và dùng regex `[.,]` cho tiền tệ. |
| **Artifact #7** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Thiết kế `data/fr12-access-control.json` (>=12 ca) cho FR-12 Kiểm soát truy cập (Admin & User)." | Sinh 14 ca kiểm tra chuyển hướng chưa đăng nhập, user thường gọi API/UI admin, và đăng nhập sai mật khẩu dùng `admin@eshop.com`. | `INCOMPLETE` | Thiếu cô lập dữ liệu kiểm thử (ISTQB FL §5.4): dùng `admin@eshop.com` cho test âm tính làm tăng `login_attempts` và khóa tài khoản admin dùng chung cho các test sau. | Đổi ca `TC-FR12-05` sang `nonexistent_admin@eshop.com` để bảo toàn trạng thái tài khoản `admin@eshop.com`. |
| **Artifact #8** | **Tool:** Antigravity AI<br>**Time:** 14:27 11/12/2026<br>**Prompt:** "Viết `tests/fr12-access-control.spec.ts` đăng nhập user trên storefront `/login` bằng `input[type=\"email\"]` và nút `'Đăng nhập'`." | Sinh hàm `web_user_login` tìm `input[type="email"]` và nút `'Đăng nhập'`. | `INVALID` | Suy đoán DOM không khớp mã nguồn `Login.jsx` (ISTQB FL §6.2): cả 2 ô thực tế đều là `type="text"` (`Username` / `Mật khẩu`) và nút bấm là `'Sign In'`, gây timeout ở `TC-FR12-11`. | Kiểm tra `Login.jsx` và sửa selector theo nhãn label thực tế cùng nút `getByRole('button', { name: 'Sign In' })`; chuẩn hóa `TC-FR12-14` kiểm tra `"Vui lòng đăng nhập"` khi chưa đăng nhập. |
| **Artifact #9** | **Tool:** Antigravity AI<br>**Time:** 14:25 11/12/2026<br>**Prompt:** "Tạo Agent Skill `hw04-playwright-automation/SKILL.md` chuẩn hóa quy trình data-driven đa trình duyệt." | Sinh `SKILL.md` gồm 6 bước: kiểm tra SUT trước, tách JSON, viết spec >=3 assertion patterns, cấu hình 3 trình duyệt, human review, báo cáo lỗi. | `VALID` | Phản ánh đúng quy trình kiểm thử có cấu trúc và quản lý rủi ro tự động hóa theo ISTQB FL §6.1–6.2. | Chấp nhận và lưu tại `.agents/skills/hw04-playwright-automation/SKILL.md`. |
| **Artifact #10** | **Tool:** Antigravity AI<br>**Time:** 14:40 11/12/2026<br>**Prompt:** "Tổng hợp báo cáo lỗi `bug_report.md` từ kết quả chạy 3 trình duyệt (126 lượt chạy)." | Tổng hợp 8 lỗi SUT (`BUG-FR01-01..03`, `BUG-FR09-01..03`, `BUG-FR12-01..02`) kèm bước tái hiện và link ảnh chụp. | `VALID` | Đáp ứng chuẩn báo cáo khiếm khuyết (ISTQB FL §5.5 Defect Management: ID, mức độ, bước tái hiện, kết quả mong đợi/thực tế, bằng chứng). | Đối chiếu lại toàn bộ 13 tệp ảnh trong `screenshots/bugs/` và xác nhận đúng 8 lỗi thực tế (102 pass / 24 fail). |

---

## 4. Bảng Tổng Hợp Độ Chính Xác Của AI (Summary of AI Accuracy)

| Chỉ số | Số lượng | Tỷ lệ (%) |
|---|---|---|
| **Tổng số artifact do AI tạo được kiểm toán** | **10** | **100%** |
| **VALID** (Chính xác, chấp nhận nguyên bản) | 4 | 40% |
| **INVALID** (Sai, phải sửa/loại bỏ phần lỗi) | 3 | 30% |
| **INCOMPLETE** (Cần bổ sung/chỉnh sửa mới đạt) | 3 | 30% |

---

## 5. Kết Luận & Phê Bình AI (AI Critique — Bắt Buộc 200–300 Từ)

Trong quá trình hợp tác với AI để xây dựng bộ kiểm thử Playwright cho hệ thống EShop, AI thể hiện thế mạnh rõ rệt ở khả năng tạo nhanh khung mã TypeScript, vòng lặp data-driven từ JSON và cấu hình đa trình duyệt. Tuy nhiên, qua kiểm toán thực tế, AI bộc lộ ba điểm yếu lặp lại. Thứ nhất, khi chưa có ngữ cảnh mã nguồn trực tiếp, AI thường tự suy đoán selector DOM, nhãn nút bấm và mã HTTP theo thói quen phổ biến—chẳng hạn giả định `input[type="email"]`, nút `"Đăng nhập"` hay mã `201` thay vì cấu trúc thực trong `Register.jsx`, `Login.jsx` và `server.js`. Thứ hai, AI đánh giá thấp sự phụ thuộc trạng thái trong cơ sở dữ liệu: việc dùng email tĩnh ở FR-01 hay dùng `admin@eshop.com` cho ca đăng nhập sai ở FR-12 dễ gây trùng lặp hoặc khóa tài khoản dây chuyền giữa các lượt chạy. Thứ ba, AI đôi khi dùng lệnh chờ cứng `waitForTimeout` và bỏ qua khác biệt về proxy/cổng bị chặn trên Firefox hoặc định dạng số theo locale trên WebKit. Nguyên nhân cốt lõi là mô hình ngôn ngữ sinh mã dựa trên xác suất từ dữ liệu huấn luyện chứ không trực tiếp thực thi trên DOM và SQLite thực tế. Nguyên tắc quan trọng nhất mà tôi rút ra khi cộng tác với AI là **kiểm chứng gắn với mã nguồn và chạy lặp đa trình duyệt**: luôn đọc kỹ component/API trước khi sinh test, tách dữ liệu ra JSON, và con người phải rà soát mọi ca lỗi để phân biệt chính xác giữa lỗi script và khiếm khuyết thực sự của phần mềm.

---

## 6. Tuyên Bố Bắt Buộc & Chữ Ký (Mandatory Disclosure)

> "Các bộ dữ liệu kiểm thử (`data/*.json`), kịch bản kiểm thử Playwright (`tests/*.spec.ts`), cấu hình đa trình duyệt (`playwright.config.ts`), Agent Skill và các báo cáo ban đầu được tạo với sự hỗ trợ của Antigravity AI; tôi đã trực tiếp rà soát mã nguồn SUT, sửa các lỗi selector, mã trạng thái HTTP, cơ chế chờ không ổn định và cô lập dữ liệu tài khoản dùng chung, đồng thời bổ sung các kiểm chứng đa trình duyệt và đối chiếu toàn bộ 126 lượt chạy thực tế. Báo cáo Kiểm toán AI chi tiết được đính kèm theo mẫu quy định. Tôi xác nhận không sử dụng AI để làm giả bất kỳ bằng chứng thực thi nào thuộc danh mục bị cấm."

| Thông tin xác nhận | Chi tiết |
|---|---|
| **Họ và tên sinh viên:** | Long |
| **Mã số sinh viên:** | `23120294` |
| **Môn học:** | CS423 / CSC13003 – Kiểm thử phần mềm |
| **Ngày ký:** | `2026-12-11` |
| **Chữ ký:** | *(Long)* |
