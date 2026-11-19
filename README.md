# Hệ thống Quản lý Sinh viên (SMS)

Ứng dụng web quản lý hồ sơ sinh viên, học phần, ghi danh và điểm — bài tập môn học, phát triển theo Scrum.

- **backend/** — NestJS 10 + Prisma + SQLite, Swagger, JWT.
- **frontend/** — React 18 + TypeScript + Vite, Tailwind, TanStack Query, React Hook Form + Zod, Zustand.
- **docs/** — Product backlog và nhật ký sprint.

## Yêu cầu

- Node.js ≥ 20 (đã thử trên Node 26) và npm. Không cần cài CSDL — SQLite là 1 file trong `backend/prisma/`.

## Chạy local

```bash
npm run setup   # cài thư viện cho cả 2 phần, tạo backend/.env, tạo CSDL và seed dữ liệu demo
npm run dev     # chạy API (cổng 3000) và web (cổng 5173) cùng lúc
```

- Web: http://localhost:5173
- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs (bấm **Authorize**, dán access token lấy từ `POST /auth/login`)

Chạy `npm run setup` lần nữa sẽ **xóa toàn bộ dữ liệu và seed lại** dữ liệu demo.

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | admin@sms.edu.vn | Admin@123 |
| Giảng viên | gv1@sms.edu.vn | Giangvien@123 |
| Giảng viên | gv2@sms.edu.vn | Giangvien@123 |
| Sinh viên SV001 – Lê Minh Châu | sv001@sms.edu.vn | 15032004 |
| Sinh viên SV002 – Phạm Quốc Dũng | sv002@sms.edu.vn | 22072004 |
| Sinh viên SV003 – Hoàng Thu Hà | sv003@sms.edu.vn | 02112004 |
| Sinh viên SV004 – Vũ Đức Khang | sv004@sms.edu.vn | 30012004 |
| Sinh viên SV005 – Đỗ Ngọc Lan | sv005@sms.edu.vn | 09092004 |

Mật khẩu sinh viên = ngày sinh dạng `ddmmyyyy`.

## Kiểm thử

```bash
npm test                         # tất cả: unit + e2e backend, rồi test frontend
npm --prefix backend test        # unit test backend (Jest)
npm --prefix backend run test:e2e  # e2e backend — dùng CSDL riêng prisma/test.db
npm --prefix frontend test       # test frontend (Vitest + Testing Library)
npm run lint
```

## Quy trình Scrum

- Mỗi sprint làm trên nhánh `sprint-N`, xong thì merge vào `main` và gắn tag `vN.0` (VD: `v0.1.0` cho Sprint 1).
- Commit ghi mã user story, VD: `feat(US07): ghi danh sinh viên`.
- Backlog: [docs/product-backlog.md](docs/product-backlog.md) · Nhật ký sprint: [docs/sprint-log.md](docs/sprint-log.md)

## Quy ước API

- Prefix `/api/v1`, dữ liệu camelCase (CSDL snake_case).
- Danh sách: `{ data, meta: { page, limit, total } }`.
- Lỗi: `{ statusCode, error, message }` — `error` là mã lỗi (VD: `INVALID_CREDENTIALS`, `FORBIDDEN`, `SECTION_FULL`).
- Gửi kèm `Authorization: Bearer <accessToken>` (token hạn 1 ngày).
