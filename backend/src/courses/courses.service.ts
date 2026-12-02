import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Paginated } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, ListCoursesQueryDto, UpdateCourseDto } from './dto/courses.dto';

/** Học kỳ và sĩ số mặc định khi tự mở lớp học phần cho học phần mới. */
export const DEFAULT_SEMESTER_CODE = 'HK1-2026';
export const DEFAULT_CAPACITY = 50;

const courseInclude = {
  sections: { include: { semester: true }, orderBy: { sectionCode: 'asc' } },
} as const;
type CourseRow = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;

export interface SectionView {
  id: string;
  sectionCode: string;
  semesterCode: string;
  capacity: number;
  enrolledCount: number;
}

export interface CourseView {
  id: string;
  code: string;
  name: string;
  credits: number;
  /** Lớp học phần đầu tiên (mỗi học phần hiện có 1 lớp). */
  section: SectionView | null;
}

function toCourseView(c: CourseRow): CourseView {
  const s = c.sections[0];
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    credits: c.credits,
    section: s
      ? {
          id: s.id,
          sectionCode: s.sectionCode,
          semesterCode: s.semester.code,
          capacity: s.capacity,
          enrolledCount: s.enrolledCount,
        }
      : null,
  };
}

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(q: ListCoursesQueryDto): Promise<Paginated<CourseView>> {
    const [rows, total] = await Promise.all([
      this.prisma.course.findMany({
        include: courseInclude,
        orderBy: { code: 'asc' },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.course.count(),
    ]);
    return { data: rows.map(toCourseView), meta: { page: q.page, limit: q.limit, total } };
  }

  async findOne(id: string): Promise<CourseView> {
    const c = await this.prisma.course.findUnique({ where: { id }, include: courseInclude });
    if (!c) {
      throw new NotFoundException({ error: 'NOT_FOUND', message: 'Không tìm thấy học phần' });
    }
    return toCourseView(c);
  }

  /** US04 — Tạo học phần + tự mở lớp <code>-01 ở học kỳ HK1-2026 (cùng transaction). */
  async create(dto: CreateCourseDto): Promise<CourseView> {
    const course = await this.prisma.$transaction(async (tx) => {
      const semester = await tx.semester.findUnique({ where: { code: DEFAULT_SEMESTER_CODE } });
      if (!semester) {
        throw new BadRequestException({
          error: 'VALIDATION_ERROR',
          message: `Chưa có học kỳ ${DEFAULT_SEMESTER_CODE}, vui lòng chạy lại seed`,
        });
      }
      // Trùng mã học phần → Prisma P2002 → filter trả 409 "Mã học phần đã tồn tại".
      return tx.course.create({
        data: {
          code: dto.code,
          name: dto.name,
          credits: dto.credits,
          sections: {
            create: {
              sectionCode: `${dto.code}-01`,
              semesterId: semester.id,
              capacity: DEFAULT_CAPACITY,
            },
          },
        },
        include: courseInclude,
      });
    });
    return toCourseView(course);
  }

  /** US04 — Cập nhật mã / tên / số tín chỉ. */
  async update(id: string, dto: UpdateCourseDto): Promise<CourseView> {
    await this.findOne(id);
    const course = await this.prisma.course.update({
      where: { id },
      data: dto,
      include: courseInclude,
    });
    return toCourseView(course);
  }
}
