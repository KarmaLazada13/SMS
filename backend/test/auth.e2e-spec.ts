import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, DEMO, loginAs } from './app.factory';

describe('Sprint 1 — Xác thực & phân quyền (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<INestApplication['getHttpServer']>;

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
  });
  afterAll(() => app.close());

  describe('US13 — Đăng nhập', () => {
    it('tài khoản demo của cả 3 vai trò đăng nhập được', async () => {
      for (const [role, [email, password]] of Object.entries(DEMO)) {
        const res = await request(http).post('/api/v1/auth/login').send({ email, password });
        expect(res.status).toBe(200);
        expect(res.body.accessToken).toEqual(expect.any(String));
        expect(res.body.user.role).toBe(role.toUpperCase());
        expect(res.body.user).not.toHaveProperty('passwordHash');
      }
    });

    it('sai mật khẩu → 401 với định dạng lỗi chuẩn', async () => {
      const res = await request(http)
        .post('/api/v1/auth/login')
        .send({ email: DEMO.admin[0], password: 'sai-mat-khau' });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        statusCode: 401,
        error: 'INVALID_CREDENTIALS',
        message: 'Email hoặc mật khẩu không đúng',
      });
    });

    it('email sai định dạng → 400 VALIDATION_ERROR', async () => {
      const res = await request(http)
        .post('/api/v1/auth/login')
        .send({ email: 'khong-phai-email', password: 'x' });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('VALIDATION_ERROR');
    });

    it('gửi trường thừa → bị từ chối (whitelist)', async () => {
      const res = await request(http)
        .post('/api/v1/auth/login')
        .send({ email: DEMO.admin[0], password: DEMO.admin[1], role: 'ADMIN' });
      expect(res.status).toBe(400);
    });
  });

  describe('US14 — Phân quyền theo vai trò', () => {
    it('chưa đăng nhập → 401', async () => {
      const res = await request(http).get('/api/v1/me');
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('UNAUTHORIZED');
    });

    it('token giả → 401', async () => {
      await request(http).get('/api/v1/me').set('Authorization', 'Bearer abc.def.ghi').expect(401);
    });

    it('mọi vai trò đều xem được /me của chính mình', async () => {
      const token = await loginAs(app, ...DEMO.student);
      const res = await request(http).get('/api/v1/me').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ email: DEMO.student[0], role: 'STUDENT', code: 'SV001' });
    });

    it('Admin xem được danh sách tài khoản, có phân trang', async () => {
      const token = await loginAs(app, ...DEMO.admin);
      const res = await request(http)
        .get('/api/v1/users?page=1&limit=3')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
      expect(res.body.meta).toEqual({ page: 1, limit: 3, total: 8 });
    });

    it.each([
      ['giảng viên', DEMO.lecturer],
      ['sinh viên', DEMO.student],
    ] as const)('%s gọi /users → 403 FORBIDDEN', async (_name, [email, password]) => {
      const token = await loginAs(app, email, password);
      const res = await request(http).get('/api/v1/users').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
      expect(res.body.error).toBe('FORBIDDEN');
    });

    it('tài khoản bị Admin vô hiệu hóa → token cũ hết dùng được, không đăng nhập lại được', async () => {
      const adminToken = await loginAs(app, ...DEMO.admin);
      const gv2Token = await loginAs(app, 'gv2@sms.edu.vn', 'Giangvien@123');
      const me = await request(http).get('/api/v1/me').set('Authorization', `Bearer ${gv2Token}`);

      await request(http)
        .patch(`/api/v1/users/${me.body.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);

      await request(http).get('/api/v1/me').set('Authorization', `Bearer ${gv2Token}`).expect(401);
      const relogin = await request(http)
        .post('/api/v1/auth/login')
        .send({ email: 'gv2@sms.edu.vn', password: 'Giangvien@123' });
      expect(relogin.status).toBe(403);
      expect(relogin.body.error).toBe('ACCOUNT_DISABLED');

      // Khôi phục để không ảnh hưởng test khác
      await request(http)
        .patch(`/api/v1/users/${me.body.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: true })
        .expect(200);
    });

    it('Admin không tự vô hiệu hóa chính mình', async () => {
      const token = await loginAs(app, ...DEMO.admin);
      const me = await request(http).get('/api/v1/me').set('Authorization', `Bearer ${token}`);
      const res = await request(http)
        .patch(`/api/v1/users/${me.body.id}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({ isActive: false });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('CANNOT_DISABLE_SELF');
    });
  });

  describe('US15 — Đăng xuất', () => {
    it('POST /auth/logout với token hợp lệ → 204', async () => {
      const token = await loginAs(app, ...DEMO.student);
      await request(http)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(204);
    });

    it('sau khi client xóa token, gọi API cần đăng nhập → 401', async () => {
      await request(http).get('/api/v1/me').expect(401);
    });
  });
});
