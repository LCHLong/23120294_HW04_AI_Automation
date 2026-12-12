# HW04 – Kiểm Thử Tự Động Web Với AI (EShop SUT)

- **Sinh viên thực hiện:** Lê Chí Hoàng Long
- **Mã số sinh viên (MSSV):** `23120294`
- **Repository GitHub công khai:** [https://github.com/LCHLong/23120294_HW04_AI_Automation](https://github.com/LCHLong/23120294_HW04_AI_Automation)
- **Trang GitHub Issues (8 lỗi SUT):** [https://github.com/KTPM2026/HW04/issues](https://github.com/KTPM2026/HW04/issues) (`#11`–`#18`)
- **Video Demo (YouTube Unlisted - Task 2):** [https://youtu.be/-gPdHo0qobA](https://youtu.be/-gPdHo0qobA)
- **Video Demo Agent Skill (YouTube Unlisted):** [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ)

---

## Lưu Ý Quan Trọng Khi Mở Báo Cáo HTML Playwright

> [!IMPORTANT]
> **Không mở trực tiếp `playwright-report/index.html` bằng đường dẫn `file://`!**
> Trình duyệt chặn `<script type="module">` theo chính sách CORS khi mở từ `file://`, dẫn đến màn hình đen.
> Hãy chạy lệnh sau trong thư mục `23120294_HW04_AI_Automation_100/` để xem báo cáo đầy đủ:
> ```bash
> npx playwright show-report
> ```
> Báo cáo hiển thị rõ thông tin định danh ở phần Metadata: **`Run by: 23120294 | Timestamp: <ISO-8601>`**.

---

## Vị Trí Các Tệp Data-Driven & Kiểm Thử (Assertions)

| Chức năng | Dữ liệu kiểm thử (JSON) | Kịch bản kiểm thử (`.spec.ts`) | Số ca | Mẫu Assertion sử dụng (>= 6) |
|---|---|---|---|---|
| **FR-01:** Đăng ký tài khoản | `data/fr01-register.json` | `tests/fr01-register.spec.ts` | 14 | `toBeVisible`, `toContainText`, `toHaveURL`, `toHaveAttribute`, `toHaveValue`, HTTP status/DOM |
| **FR-09:** Mã giảm giá | `data/fr09-coupons.json` | `tests/fr09-coupons.spec.ts` | 14 | `toBeVisible`/`not.toBeVisible`, `toContainText`, `toHaveValue`, `toBeDisabled`/`toBeEnabled`, `toHaveURL`, HTTP status/regex |
| **FR-12:** Kiểm soát truy cập | `data/fr12-access-control.json` | `tests/fr12-access-control.spec.ts` | 14 | `toBeVisible`, `toHaveCount`, `toHaveValue`, `toContainText`, `toHaveURL`, `expect.poll`, HTTP status/`localStorage` |

---

## Báo Cáo Tổng Hợp Kết Quả Kiểm Thử (Test Summary Report)

| Chỉ số | Giá trị |
|---|---|
| **Số chức năng tự động hóa** | 3 (FR-01 Đăng ký tài khoản, FR-09 Mã giảm giá, FR-12 Kiểm soát truy cập) |
| **Tổng số test case tự động hóa** | 42 (14 ca / chức năng) |
| **Tổng số lượt thực thi (3 trình duyệt)** | 126 (42 ca × 3 trình duyệt: Chromium, Firefox, WebKit) |
| **Số lượt Pass** | 102 (34 / trình duyệt) |
| **Số lượt Fail** | 24 (8 / trình duyệt — 100% là lỗi thực sự của SUT, 0 lỗi script, 0 flaky) |
| **Số lượt Skipped** | 0 |
| **Số lượt chạy trình duyệt (Browser Runs)** | 9 (3 chức năng × 3 trình duyệt) |
| **Số lỗi SUT phát hiện** | 8 lỗi thực tế (3 FR-01, 3 FR-09, 2 FR-12 — 14 ảnh minh chứng trong `screenshots/bugs/`: 13 ảnh chụp trình duyệt + 1 ảnh terminal API `BUG-FR12-01`, đã log lên [KTPM2026/HW04#11–18](https://github.com/KTPM2026/HW04/issues)) |
| **Link Video Demo** | Task 2: [https://youtu.be/-gPdHo0qobA](https://youtu.be/-gPdHo0qobA) \| Agent Skill: [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ) |

---

## Bảng Tự Đánh Giá (Mục 15 – Self-Assessment Table)

| STT | Tiêu chí | Điểm tối đa | Điểm tự đánh giá | Ghi chú |
|---|---|---|---|---|
| 1 | Task 1 – Chức năng A (FR-01: Đăng ký tài khoản) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (33 pass / 9 SUT-bug fail) |
| 1 | Task 1 – Chức năng B (FR-09: Mã giảm giá) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (33 pass / 9 SUT-bug fail) |
| 1 | Task 1 – Chức năng C (FR-12: Kiểm soát truy cập) | 25 | 25 | Data-driven JSON (14 ca), >=6 assertion patterns, chạy 3 trình duyệt (36 pass / 6 SUT-bug fail) |
| 2 | Task 2 – Video Demo (Tiếng Việt, >=5 phút, `whoami`/`hostname`, 1+ AI fix) | 15 | 15 | Đã hoàn thành và đăng tải YouTube Unlisted: [https://youtu.be/-gPdHo0qobA](https://youtu.be/-gPdHo0qobA) |
| 3 | Agent Skills (`hw04-playwright-automation`) | 10 | 10 | Lưu tại `skill/hw04-playwright-automation/SKILL.md`; Video demo: [https://youtu.be/G9EYhlzsyCQ](https://youtu.be/G9EYhlzsyCQ) |
| | **Tổng cộng** | **100** | **100** | |

---

## Danh Mục Tài Liệu Nộp Bài
- [Báo cáo chính (Main Report)](docs/main_report.md) ([PDF](docs/main_report.pdf))
- [Báo cáo Kiểm toán AI & Phê bình AI (AI Audit Report)](docs/ai_audit_report.md) ([PDF](docs/ai_audit_report.pdf))
- [Báo cáo Lỗi hệ thống (Bug Report)](docs/bug_report.md) ([PDF](docs/bug_report.pdf))
- [Agent Skill tái sử dụng](skill/hw04-playwright-automation/SKILL.md)
- [Lịch sử Git Commit](git_commit_log.txt)
