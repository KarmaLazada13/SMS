import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Paginated } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnrollmentDto, ListEnrollmentsQueryDto } from './dto/enrollments.dto';

const enrollmentInclude = { student: { include: { class: true } } } as const;
type EnrollmentRow = Prisma.EnrollmentGetPayload<{ include: typeof enrollmentInclude }>;

export interface EnrollmentView {
  id: string;
  sectionId: string;
  status: string;
  createdAt: string;
  student: { id: string; studentCode: string; fullName: string; classCode: string };
}

function toEnrollmentView(e: EnrollmentRow): EnrollmentView {
  return {
    id: e.id,
    sectionId: e.sectionId,
    status: e.status,
    createdAt: e.createdAt.toISOString(),
    student: {
      id: e.student.id,
      studentCode: e.student.studentCode,
      fullName: e.student.fullName,
      classCode: e.student.class.code,
    },
  };
}

const notFound = (message: string) => new NotFoundException({ error: 'NOT_FOUND', message });

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * US07 — Ghi danh trong 1 transaction: kiểm tra còn chỗ → tạo enrollment → tăng sĩ số.
   * Ghi danh trùng → unique (student_id, section_id) → P2002 → filter trả 409.
   */
  async enroll(dto: CreateEnrollmentDto): Promise<EnrollmentView> {
    const enrollment = await this.prisma.$transaction(async (tx) => {
      const student = await tx.student.findFirst({
        where: { id: dto.studentId, deletedAt: null },
      });
      if (!student) throw notFound('Không tìm thấy sinh viên');

      const section = await tx.courseSection.findUnique({ where: { id: dto.sectionId } });
      if (!section) throw notFound('Không tìm thấy lớp học phần');

      if (section.enrolledCount >= section.capacity) {
        throw new ConflictException({
          error: 'SECTION_FULL',
          message: 'Lớp học phần đã đủ sĩ số',
        });
      }

      const created = await tx.enrollment.create({
        data: { studentId: dto.studentId, sectionId: dto.sectionId },
        include: enrollmentInclude,
      });
      await tx.courseSection.update({
        where: { id: dto.sectionId },
        data: { enrolledCount: { increment: 1 } },
      });
      return created;
    });
    return toEnrollmentView(enrollment);
  }

  /** US07 — Danh sách sinh viên đã ghi danh vào 1 lớp học phần. */
  async listBySection(
    sectionId: string,
    q: ListEnrollmentsQueryDto,
  ): Promise<Paginated<EnrollmentView>> {
    const section = await this.prisma.courseSection.findUnique({ where: { id: sectionId } });
    if (!section) throw notFound('Không tìm thấy lớp học phần');

    const where: Prisma.EnrollmentWhereInput = { sectionId, status: 'ENROLLED' };
    const [rows, total] = await Promise.all([
      this.prisma.enrollment.findMany({
        where,
        include: enrollmentInclude,
        orderBy: { student: { studentCode: 'asc' } },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.enrollment.count({ where }),
    ]);
    return { data: rows.map(toEnrollmentView), meta: { page: q.page, limit: q.limit, total } };
  }
}
