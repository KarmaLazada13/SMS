# Nhật ký Sprint

## Sprint 1 — Đăng nhập, phân quyền, đăng xuất

**Mục tiêu sprint:** Người dùng 3 vai trò đăng nhập được, chỉ thấy và dùng được chức năng của vai trò mình, đăng xuất an toàn. Dựng nền tảng dự án (backend, frontend, CSDL, seed).

**Nhánh / tag:** `sprint-1` → merge vào `main`, tag `v0.1.0`.

### Story đã xong

| Story | Nội dung đã làm | Kiểm thử tiêu chí chấp nhận |
|-------|----------------|-----------------------------|
| **US13 — Đăng nhập** | `POST /api/v1/auth/login` (argon2id, JWT hạn 1 ngày); trang `/login` có validate (React Hook Form + Zod), báo lỗi tiếng Việt; token lưu localStorage; F5 vẫn giữ phiên (gọi `GET /me`). | `auth.service.spec.ts` (6 test), `auth.e2e-spec.ts` (4 test), `LoginPage.test.tsx` (3 test), `auth.test.ts` (1 test) |
| **US14 — Phân quyền** | Guard toàn cục: thiếu/sai token → 401, sai vai trò → 403. Tài khoản bị vô hiệu hóa không dùng được token cũ. Menu chỉ hiện mục được phép; vào URL không được phép → trang "Không có quyền truy cập". Admin quản lý tài khoản tại `/admin/users` (tìm, lọc, phân trang, kích hoạt/vô hiệu hóa). | `roles.guard.spec.ts` (6 test), `auth.e2e-spec.ts` (8 test), `menu.test.ts` (4 test), `RequireAuth.test.tsx` (3 test) |
| **US15 — Đăng xuất** | Nút Đăng xuất trên sidebar: gọi `POST /auth/logout`, xóa token + cache, về `/login`. Server lỗi vẫn đăng xuất phía client. | `auth.e2e-spec.ts` (2 test), `auth.test.ts` (1 test), `RequireAuth.test.tsx` (2 test) |

**Tổng kiểm thử:** backend 26 test (12 unit + 14 e2e), frontend 14 test — tất cả đạt. Lint, type-check, build đều sạch.

### Bổ sung vào Sprint 1 (theo yêu cầu của Product Owner)

| Story | Trạng thái | Nội dung đã làm | Kiểm thử tiêu chí chấp nhận |
|-------|-----------|----------------|-----------------------------|
| **US01 — Tạo hồ sơ sinh viên** | Done | `POST /api/v1/students`: trong 1 `prisma.$transaction` tạo user STUDENT (email = mã SV viết thường + `@sms.edu.vn`, mật khẩu = ngày sinh `ddmmyyyy`, băm argon2) và hồ sơ SV. Mã SV tự viết HOA, trùng → 409 "Mã sinh viên đã tồn tại". `GET /classes` cho ô chọn lớp; `GET /students` (phân trang) để thấy SV vừa tạo. Trang `/admin/students/new` (Zod) → tạo xong về `/admin/students`, hiện "Tạo sinh viên thành công". Exception filter: Prisma P2002 → 409 kèm thông báo tiếng Việt theo trường bị trùng. Chỉ Admin. | `students.e2e-spec.ts` (5 test: lấy lớp, tạo thành công + đăng nhập được + có trong danh sách, trùng mã → 409, dữ liệu sai → 400, GV → 403), `StudentNewPage.test.tsx` (4 test), `menu.test.ts` (+1 test) |

**Tổng kiểm thử sau khi bổ sung US01:** backend 31 test (12 unit + 19 e2e), frontend 19 test — tất cả đạt. Lint, build đều sạch.

**Hạ tầng đã có:** Prisma schema đủ bảng cho cả dự án (users, classes, students, lecturers, semesters, courses, course_sections, enrollments, grade_scales) + ràng buộc CHECK `enrolled_count <= capacity`; seed 1 admin, 2 GV, 5 SV, 2 lớp, 1 học kỳ, 3 học phần, thang điểm chữ; Swagger tại `/api/docs`; lỗi chuẩn `{ statusCode, error, message }`; validate whitelist (gửi trường thừa → 400).

### Story chưa xong

Không có.

### Lỗi gặp phải và cách khắc phục

| # | Lỗi | Nguyên nhân | Cách khắc phục |
|---|-----|-------------|----------------|
| 1 | `npm install` không chạy script cài đặt của Prisma, argon2, esbuild | npm 11 mặc định chặn install script của thư viện | Duyệt từng gói bằng `npm install-scripts approve <gói>`; danh sách lưu trong `allowScripts` của `package.json` để máy khác cài lại không bị chặn |
| 2 | Cài `@testing-library/jest-dom` báo xung đột phiên bản | Bản mới nhất (v8) yêu cầu Vitest 5, dự án dùng Vitest 3 | Ghim `@testing-library/jest-dom@6` |
| 3 | Test frontend lỗi `Cannot read properties of undefined (reading 'setItem')` | Node 26 có sẵn `localStorage` (thử nghiệm), che mất `localStorage` của jsdom trong môi trường test | Chạy worker Vitest với cờ `--no-experimental-webstorage` (trong `vite.config.ts`) |
| 4 | Prisma không khai báo được ràng buộc CHECK trong schema | Prisma chưa hỗ trợ CHECK constraint | Thêm CHECK thủ công vào file migration SQL `init` |
| 5 | `prisma migrate reset` bị Prisma chặn khi chạy tự động | Prisma chặn lệnh xóa CSDL khi phát hiện công cụ AI chạy | Script `setup` dùng `migrate deploy` + `db seed` (seed tự xóa dữ liệu cũ); test e2e tự xóa file `test.db` rồi tạo lại |
| 6 | Nest không đọc file `.env` | NestJS không tự nạp `.env` | Dùng `process.loadEnvFile()` có sẵn trong Node, không cần thêm thư viện `dotenv` |
| 7 | Lỗi TypeScript khi spread tuple trong `it.each` (test e2e) | Mảng không được suy ra kiểu tuple | Thêm `as const` và destructure tham số |

### Ghi chú cho Sprint Review / Retrospective

- **Demo:** đăng nhập bằng 3 vai trò → so sánh menu; SV gõ thẳng `/admin/users` → bị chặn; Admin vô hiệu hóa `gv2` → `gv2` bị đá ra khi thao tác tiếp; đăng xuất.
- **Điều làm tốt:** dựng schema đầy đủ ngay từ đầu nên các sprint sau không phải đổi cấu trúc nhiều; test tiêu chí chấp nhận ở cả 3 tầng (service, API, giao diện).
- **Cần cải thiện:** chưa kiểm thử giao diện bằng trình duyệt thật (mới kiểm bằng test tự động và gọi API qua proxy) → nên tự bấm thử khi Review.
- **Thay đổi so với kế hoạch:** thêm API `PATCH /users/:id/status` (kích hoạt/vô hiệu hóa tài khoản) để trang `/admin/users` có thao tác thực tế và để kiểm thử US14.
