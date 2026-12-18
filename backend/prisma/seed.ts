import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

/** Mật khẩu mặc định của SV = ngày sinh dạng ddmmyyyy. */
function dobPassword(dob: Date): string {
  const d = String(dob.getUTCDate()).padStart(2, '0');
  const m = String(dob.getUTCMonth() + 1).padStart(2, '0');
  return `${d}${m}${dob.getUTCFullYear()}`;
}

async function main() {
  // Xóa dữ liệu cũ theo thứ tự phụ thuộc → seed chạy lại được nhiều lần.
  await prisma.enrollment.deleteMany();
  await prisma.courseSection.deleteMany();
  await prisma.student.deleteMany();
  await prisma.lecturer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.class.deleteMany();
  await prisma.course.deleteMany();
  await prisma.semester.deleteMany();
  await prisma.gradeScale.deleteMany();

  await prisma.gradeScale.createMany({
    data: [
      { letter: 'A', minScore: 8.5, grade4: 4 },
      { letter: 'B', minScore: 7.0, grade4: 3 },
      { letter: 'C', minScore: 5.5, grade4: 2 },
      { letter: 'D', minScore: 4.0, grade4: 1 },
      { letter: 'F', minScore: 0, grade4: 0 },
    ],
  });

  await prisma.user.create({
    data: {
      email: 'admin@sms.edu.vn',
      passwordHash: await argon2.hash('Admin@123'),
      role: 'ADMIN',
    },
  });

  const lecturers = [
    { code: 'GV001', name: 'Nguyễn Văn An', degree: 'Tiến sĩ', email: 'gv1@sms.edu.vn' },
    { code: 'GV002', name: 'Trần Thị Bình', degree: 'Thạc sĩ', email: 'gv2@sms.edu.vn' },
  ];
  const lecturerPw = await argon2.hash('Giangvien@123');
  for (const l of lecturers) {
    await prisma.user.create({
      data: {
        email: l.email,
        passwordHash: lecturerPw,
        role: 'LECTURER',
        lecturer: { create: { lecturerCode: l.code, fullName: l.name, degree: l.degree } },
      },
    });
  }

  const cntt = await prisma.class.create({ data: { code: 'CNTT-K20', cohort: 'K20' } });
  const ktpm = await prisma.class.create({ data: { code: 'KTPM-K20', cohort: 'K20' } });

  const students = [
    { code: 'SV001', name: 'Lê Minh Châu', dob: '2004-03-15', gender: 'FEMALE', classId: cntt.id },
    { code: 'SV002', name: 'Phạm Quốc Dũng', dob: '2004-07-22', gender: 'MALE', classId: cntt.id },
    { code: 'SV003', name: 'Hoàng Thu Hà', dob: '2004-11-02', gender: 'FEMALE', classId: cntt.id },
    { code: 'SV004', name: 'Vũ Đức Khang', dob: '2004-01-30', gender: 'MALE', classId: ktpm.id },
    { code: 'SV005', name: 'Đỗ Ngọc Lan', dob: '2004-09-09', gender: 'FEMALE', classId: ktpm.id },
  ];
  for (const s of students) {
    const dob = new Date(`${s.dob}T00:00:00Z`);
    await prisma.user.create({
      data: {
        email: `${s.code.toLowerCase()}@sms.edu.vn`,
        passwordHash: await argon2.hash(dobPassword(dob)),
        role: 'STUDENT',
        student: {
          create: {
            studentCode: s.code,
            fullName: s.name,
            dob,
            gender: s.gender,
            phone: '0900000' + s.code.slice(-3),
            address: 'TP. Hồ Chí Minh',
            classId: s.classId,
          },
        },
      },
    });
  }

  const semester = await prisma.semester.create({
    data: {
      code: 'HK1-2026',
      startDate: new Date('2026-09-01T00:00:00Z'),
      endDate: new Date('2027-01-15T00:00:00Z'),
    },
  });

  await prisma.course.createMany({
    data: [
      { code: 'IT001', name: 'Nhập môn lập trình', credits: 3 },
      { code: 'IT002', name: 'Cơ sở dữ liệu', credits: 3 },
      { code: 'IT003', name: 'Công nghệ phần mềm', credits: 4 },
    ],
  });

  // Mỗi học phần có sẵn 1 lớp học phần <mã>-01 ở HK1-2026, sĩ số tối đa 50.
  for (const course of await prisma.course.findMany({ orderBy: { code: 'asc' } })) {
    await prisma.courseSection.create({
      data: {
        sectionCode: `${course.code}-01`,
        courseId: course.id,
        semesterId: semester.id,
        capacity: 50,
      },
    });
  }

  console.log('Seed xong: 1 admin, 2 giảng viên, 5 sinh viên, 3 học phần, 3 lớp học phần.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
