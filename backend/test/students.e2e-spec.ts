import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, DEMO, loginAs } from './app.factory';

/** Mã SV tạo trong file này → xóa ở afterAll để không ảnh hưởng test khác. */
const NEW_CODE = 'SVE2E01';

describe('Sinh viên (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<INestApplication['getHttpServer']>;
  let admin: string;
  let classId: string;

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    admin = await loginAs(app, ...DEMO.admin);
    const classes = await request(http)
      .get('/api/v1/classes')
      .set('Authorization', `Bearer ${admin}`);
    classId = classes.body[0].id;
  });

  afterAll(async () => {
    const prisma = app.get(PrismaService);
    const s = await prisma.student.findUnique({ where: { studentCode: NEW_CODE } });
    if (s) {
      await prisma.student.delete({ where: { id: s.id } });
      await prisma.user.delete({ where: { id: s.userId } });
    }
    await app.close();
  });

  const newStudent = (overrides = {}) => ({
    studentCode: NEW_CODE.toLowerCase(),
    fullName: 'Trần Văn Test',
    dob: '2004-05-20',
    gender: 'MALE',
    classId,
    ...overrides,
  });

  describe('US01 — Tạo hồ sơ sinh viên', () => {
    it('GET /classes trả danh sách lớp cho form', async () => {
      const res = await request(http)
        .get('/api/v1/classes')
        .set('Authorization', `Bearer ${admin}`);
      expect(res.status).toBe(200);
      expect(res.body.map((c: { code: string }) => c.code)).toEqual(['CNTT-K20', 'KTPM-K20']);
    });

    it('Admin tạo SV → 201, có tài khoản đăng nhập bằng ngày sinh, có trong danh sách', async () => {
      const res = await request(http)
        .post('/api/v1/students')
        .set('Authorization', `Bearer ${admin}`)
        .send(newStudent());
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        studentCode: NEW_CODE,
        email: 'sve2e01@sms.edu.vn',
        dob: '2004-05-20',
        class: { code: 'CNTT-K20' },
      });

      const login = await request(http)
        .post('/api/v1/auth/login')
        .send({ email: 'sve2e01@sms.edu.vn', password: '20052004' });
      expect(login.status).toBe(200);
      expect(login.body.user).toMatchObject({ role: 'STUDENT', code: NEW_CODE });

      const list = await request(http)
        .get('/api/v1/students?limit=100')
        .set('Authorization', `Bearer ${admin}`);
      expect(list.body.data.map((s: { studentCode: string }) => s.studentCode)).toContain(NEW_CODE);
    });

    it('trùng mã SV → 409 "Mã sinh viên đã tồn tại"', async () => {
      const res = await request(http)
        .post('/api/v1/students')
        .set('Authorization', `Bearer ${admin}`)
        .send(newStudent({ studentCode: 'SV001' }));
      expect(res.status).toBe(409);
      expect(res.body).toEqual({
        statusCode: 409,
        error: 'STUDENT_CODE_EXISTS',
        message: 'Mã sinh viên đã tồn tại',
      });
    });

    it('thiếu trường / dữ liệu sai → 400 với thông báo tiếng Việt', async () => {
      const res = await request(http)
        .post('/api/v1/students')
        .set('Authorization', `Bearer ${admin}`)
        .send(newStudent({ studentCode: 'SV 9', dob: '2004-02-30' }));
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Mã sinh viên gồm 3–20 chữ cái');
    });

    it('Giảng viên tạo SV → 403', async () => {
      const token = await loginAs(app, ...DEMO.lecturer);
      const res = await request(http)
        .post('/api/v1/students')
        .set('Authorization', `Bearer ${token}`)
        .send(newStudent({ studentCode: 'SVE2E99' }));
      expect(res.status).toBe(403);
    });
  });
});
