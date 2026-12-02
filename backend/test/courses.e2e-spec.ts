import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, DEMO, loginAs } from './app.factory';

/** Mã học phần tạo trong file này → xóa ở afterAll. */
const CODES = ['E2E01', 'E2E02'];

describe('Học phần (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<INestApplication['getHttpServer']>;
  let admin: string;

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    admin = await loginAs(app, ...DEMO.admin);
  });

  afterAll(async () => {
    const prisma = app.get(PrismaService);
    const courses = await prisma.course.findMany({ where: { code: { in: CODES } } });
    const ids = courses.map((c) => c.id);
    await prisma.courseSection.deleteMany({ where: { courseId: { in: ids } } });
    await prisma.course.deleteMany({ where: { id: { in: ids } } });
    await app.close();
  });

  const auth = (token = admin) => ({ Authorization: `Bearer ${token}` });

  describe('US04 — Tạo / cập nhật học phần', () => {
    it('danh sách có sẵn 3 học phần seed, mỗi học phần có lớp <mã>-01 sĩ số 50', async () => {
      const res = await request(http).get('/api/v1/courses').set(auth());
      expect(res.status).toBe(200);
      expect(
        res.body.data.map((c: { section: { sectionCode: string } }) => c.section.sectionCode),
      ).toEqual(['IT001-01', 'IT002-01', 'IT003-01']);
      expect(res.body.data[0].section).toMatchObject({ capacity: 50, semesterCode: 'HK1-2026' });
    });

    it('tạo học phần → 201, tự mở lớp <mã>-01 ở HK1-2026, sĩ số 0/50', async () => {
      const res = await request(http)
        .post('/api/v1/courses')
        .set(auth())
        .send({ code: 'e2e01', name: 'Kiểm thử phần mềm', credits: 3 });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        code: 'E2E01',
        name: 'Kiểm thử phần mềm',
        credits: 3,
        section: {
          sectionCode: 'E2E01-01',
          semesterCode: 'HK1-2026',
          capacity: 50,
          enrolledCount: 0,
        },
      });
    });

    it('sửa tên + số tín chỉ → 200', async () => {
      const created = await request(http)
        .post('/api/v1/courses')
        .set(auth())
        .send({ code: 'E2E02', name: 'Tạm', credits: 2 });
      const res = await request(http)
        .patch(`/api/v1/courses/${created.body.id}`)
        .set(auth())
        .send({ name: 'Đã sửa', credits: 4 });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ code: 'E2E02', name: 'Đã sửa', credits: 4 });
    });

    it('tạo trùng mã → 409 "Mã học phần đã tồn tại"', async () => {
      const res = await request(http)
        .post('/api/v1/courses')
        .set(auth())
        .send({ code: 'IT001', name: 'Trùng', credits: 3 });
      expect(res.status).toBe(409);
      expect(res.body).toEqual({
        statusCode: 409,
        error: 'COURSE_CODE_EXISTS',
        message: 'Mã học phần đã tồn tại',
      });
    });

    it('sửa mã thành mã đã có → 409 "Mã học phần đã tồn tại"', async () => {
      const list = await request(http).get('/api/v1/courses').set(auth());
      const it002 = list.body.data.find((c: { code: string }) => c.code === 'IT002');
      const res = await request(http)
        .patch(`/api/v1/courses/${it002.id}`)
        .set(auth())
        .send({ code: 'IT001' });
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Mã học phần đã tồn tại');
    });

    it('số tín chỉ ngoài 1–10 → 400', async () => {
      const res = await request(http)
        .post('/api/v1/courses')
        .set(auth())
        .send({ code: 'E2E03', name: 'Sai', credits: 0 });
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Số tín chỉ từ 1 đến 10');
    });

    it('Sinh viên gọi API học phần → 403', async () => {
      const token = await loginAs(app, ...DEMO.student);
      await request(http).get('/api/v1/courses').set(auth(token)).expect(403);
      await request(http)
        .post('/api/v1/courses')
        .set(auth(token))
        .send({ code: 'E2E04', name: 'Không được', credits: 3 })
        .expect(403);
    });
  });
});
