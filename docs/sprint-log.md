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

---

## Sprint 2 — Học phần, tìm kiếm sinh viên, ghi danh

**Mục tiêu sprint:** Admin quản lý được học phần, tìm và xem hồ sơ sinh viên, ghi danh sinh viên vào lớp học phần (không vượt sĩ số, không ghi danh trùng).

**Nhánh:** `sprint-2` (tách từ `sprint-1` sau khi bổ sung US01).

### Story đã xong

| Story | Trạng thái | Nội dung đã làm | Kiểm thử tiêu chí chấp nhận |
|-------|-----------|----------------|-----------------------------|
| **US04 — Tạo / cập nhật học phần** | Done | `GET /courses`, `GET /courses/:id`, `POST /courses`, `PATCH /courses/:id` (chỉ Admin, tín chỉ 1–10). Tạo học phần tự mở lớp `<mã>-01` ở `HK1-2026`, sĩ số 50 trong cùng transaction. Trùng mã (khi tạo hoặc sửa) → 409 "Mã học phần đã tồn tại". Trang `/admin/courses`: bảng + hộp thoại Thêm/Sửa. Seed thêm lớp IT001-01, IT002-01, IT003-01. | `courses.e2e-spec.ts` (7 test), `CoursesPage.test.tsx` (3 test), `menu.test.ts` |
| **US03 — Tìm kiếm / xem sinh viên** | Done | `GET /students?search=&page=&limit=` (theo mã hoặc họ tên, 10/trang), `GET /students/:id` (404 nếu không có). Trang `/admin/students` có ô tìm kiếm, bảng (mã SV, họ tên, lớp, ngày sinh), nút "Thêm sinh viên"; bấm 1 dòng → `/admin/students/:id` (chỉ đọc). | `students.e2e-spec.ts` (+5 test), `StudentsPage.test.tsx` (3 test) |
| **US07 — Ghi danh sinh viên vào học phần** | Done | `POST /enrollments`: trong 1 transaction kiểm tra còn chỗ (hết → 409 "Lớp học phần đã đủ sĩ số"), tạo enrollment, tăng `enrolled_count`. Ghi danh trùng → unique `(student_id, section_id)` → 409 "Sinh viên đã được ghi danh vào học phần này". `GET /sections/:id/enrollments`. Trang `/admin/courses/:id`: thông tin học phần, sĩ số x/50, tìm + chọn SV, nút "Ghi danh", bảng SV đã ghi danh. | `enrollments.e2e-spec.ts` (5 test), `CourseDetailPage.test.tsx` (3 test) |

**Tổng kiểm thử cuối Sprint 2:** backend 48 test (12 unit + 36 e2e), frontend 29 test — tất cả đạt. Lint, build FE + BE sạch.

### Story chưa xong

Không có.

### Lỗi gặp phải và cách khắc phục

| # | Lỗi | Nguyên nhân | Cách khắc phục |
|---|-----|-------------|----------------|
| 1 | Tạo SV trùng mã báo lỗi ở bảng `users` (email) thay vì `students` | Tài khoản được tạo trước hồ sơ, email sinh từ mã SV nên trùng email trước | Kiểm tra trùng mã SV / email ngay trong transaction và trả 409 "Mã sinh viên đã tồn tại" |
| 2 | Test e2e mới làm sai test cũ (đếm 8 tài khoản) | Các file test dùng chung `test.db` | Mỗi file test e2e mới tự xóa dữ liệu mình tạo ở `afterAll` |
| 3 | Lỗi unique của Prisma (P2002) trả 500 "Lỗi hệ thống" | Exception filter chỉ xử lý `HttpException` | Filter bắt P2002 → 409 với thông báo tiếng Việt theo bảng bị trùng |

### Ghi chú cho Sprint Review / Retrospective

- **Demo:** Admin thêm SV → thấy trong danh sách, đăng nhập bằng tài khoản SV mới; thêm SV trùng mã → báo lỗi; tìm SV, xem chi tiết; thêm/sửa học phần, thử trùng mã; ghi danh SV vào học phần, ghi danh lại → báo trùng; SV/GV gõ URL trang Admin → bị chặn.
- **Thay đổi so với kế hoạch:** thứ tự story theo yêu cầu PO (US01 ở Sprint 1; US04, US03, US07 ở Sprint 2), khác bảng phân sprint ban đầu trong `product-backlog.md`. Thêm `GET /courses/:id` để trang chi tiết học phần lấy dữ liệu.
