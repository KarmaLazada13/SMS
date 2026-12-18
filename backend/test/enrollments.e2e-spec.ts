import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createTestApp, DEMO, loginAs } from './app.factory';

describe('Ghi danh (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<INestApplication['getHttpServer']>;
  let prisma: PrismaService;
  let admin: string;
  let sectionId: string; // IT002-01
  const studentIds: Record<string, string> = {};

  beforeAll(async () => {
    app = await createTestApp();
    http = app.getHttpServer();
    prisma = app.get(PrismaService);
    admin = await loginAs(app, ...DEMO.admin);
    sectionId = (
      await prisma.courseSection.findUniqueOrThrow({ where: { sectionCode: 'IT002-01' } })
    ).id;
    for (const s of await prisma.student.findMany()) studentIds[s.studentCode] = s.id;
  });

  /** Trả lớp IT002-01 về trạng thái seed: không ai ghi danh, sĩ số 0/50. */
  afterAll(async () => {
    await prisma.enrollment.deleteMany({ where: { sectionId } });
    await prisma.courseSection.update({
      where: { id: sectionId },
      data: { enrolledCount: 0, capacity: 50 },
    });
    await app.close();
  });

  const enroll = (studentCode: string, token = admin) =>
    request(http)
      .post('/api/v1/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ studentId: studentIds[studentCode], sectionId });

  describe('US07 — Ghi danh sinh viên vào học phần', () => {
    it('ghi danh → 201, sĩ số tăng 1, SV có trong danh sách đã ghi danh', async () => {
      const res = await enroll('SV001');
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ status: 'ENROLLED', student: { studentCode: 'SV001' } });

      const section = await prisma.courseSection.findUniqueOrThrow({ where: { id: sectionId } });
      expect(section.enrolledCount).toBe(1);

      const list = await request(http)
        .get(`/api/v1/sections/${sectionId}/enrollments`)
        .set('Authorization', `Bearer ${admin}`);
      expect(list.status).toBe(200);
      expect(list.body.meta.total).toBe(1);
      expect(list.body.data[0].student).toMatchObject({
        studentCode: 'SV001',
        fullName: 'Lê Minh Châu',
        classCode: 'CNTT-K20',
      });
    });

    it('ghi danh trùng → 409 "Sinh viên đã được ghi danh vào học phần này", sĩ số không đổi', async () => {
      const res = await enroll('SV001');
      expect(res.status).toBe(409);
      expect(res.body).toEqual({
        statusCode: 409,
        error: 'ALREADY_ENROLLED',
        message: 'Sinh viên đã được ghi danh vào học phần này',
      });
      const section = await prisma.courseSection.findUniqueOrThrow({ where: { id: sectionId } });
      expect(section.enrolledCount).toBe(1);
    });

    it('lớp đã đủ sĩ số → 409 "Lớp học phần đã đủ sĩ số"', async () => {
      await prisma.courseSection.update({ where: { id: sectionId }, data: { capacity: 1 } });
      const res = await enroll('SV002');
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({
        error: 'SECTION_FULL',
        message: 'Lớp học phần đã đủ sĩ số',
      });
      await prisma.courseSection.update({ where: { id: sectionId }, data: { capacity: 50 } });
    });

    it('lớp học phần không tồn tại → 404', async () => {
      const res = await request(http)
        .post('/api/v1/enrollments')
        .set('Authorization', `Bearer ${admin}`)
        .send({ studentId: studentIds.SV002, sectionId: '00000000-0000-4000-8000-000000000000' });
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Không tìm thấy lớp học phần');
    });

    it('Giảng viên ghi danh → 403', async () => {
      const token = await loginAs(app, ...DEMO.lecturer);
      const res = await enroll('SV003', token);
      expect(res.status).toBe(403);
    });
  });
});
