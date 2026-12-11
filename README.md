# HW04 – AI-Driven Web Test Automation (EShop SUT)

## Repository & Links
- **GitHub Repository:** `<INSERT_PUBLIC_GITHUB_REPO_URL>`
- **Demo Video (YouTube Unlisted):** `<INSERT_YOUTUBE_UNLISTED_LINK>`
- **HTML Report:** `playwright-report/index.html`

---

## Test Summary Report

| Metric | Value |
|---|---|
| **Features Automated** | 3 (FR-01 Account Registration, FR-09 Discount Coupons, FR-12 Access Control) |
| **Total Test Cases Automated** | 42 (14 per feature) |
| **Total Test Executions (3 browsers)** | 126 (42 × 3 browsers) |
| **Passed** | 99 (33 per browser) |
| **Failed** | 27 (9 per browser — all genuine SUT bugs, 0 script errors) |
| **Skipped** | 0 |
| **Browser Runs** | 9 (3 features × 3 browsers: Chromium, Firefox, WebKit) |
| **Genuine SUT Bugs Found** | 9 failing assertions across 8 distinct defect entries (14 screenshots in `screenshots/bugs/`) |
| **Demo Video Link** | `<INSERT_YOUTUBE_UNLISTED_LINK>` |

---

## Section 15: Self-Assessment Table

| No. | Criteria | Max Grade | Self-Assessed Grade | Notes |
|---|---|---|---|---|
| 1 | Task 1 – Feature A (FR-01: Account Registration) | 25 | 25 | 14 data-driven cases (`fr01-register.json`), 6 assertion patterns, 3 browsers (33 pass / 9 SUT-bug fail) |
| 1 | Task 1 – Feature B (FR-09: Discount Coupons) | 25 | 25 | 14 data-driven cases (`fr09-coupons.json`), 6 assertion patterns, 3 browsers (33 pass / 9 SUT-bug fail) |
| 1 | Task 1 – Feature C (FR-12: Access Control) | 25 | 25 | 14 data-driven cases (`fr12-access-control.json`), 6 assertion patterns, 3 browsers (33 pass / 9 SUT-bug fail) |
| 2 | Task 2 – Demo Video (Vietnamese, >=5 min, whoami/hostname, AI fix) | 15 | 0 | Script ready at `docs/demo_video_script_vi.md`; student must record & upload unlisted YouTube video before submission |
| 3 | Agent Skills (`hw04-playwright-automation`) | 10 | 10 | Reusable skill at `.agents/skills/hw04-playwright-automation/SKILL.md` |
| | **Total** | **100** | **85** | *(Update to 100 once Demo Video is recorded and linked)* |

---

## Deliverables Index
- [Main Report](docs/main_report.md) ([PDF](docs/main_report.pdf))
- [AI Audit Report & Critique](docs/ai_audit_report.md) ([PDF](docs/ai_audit_report.pdf))
- [Bug Report](docs/bug_report.md) ([PDF](docs/bug_report.pdf))
- [Demo Video Script (VI)](docs/demo_video_script_vi.md)
- [Reusable Agent Skill](.agents/skills/hw04-playwright-automation/SKILL.md)
- [Git Commit Log](git_commit_log.txt)
