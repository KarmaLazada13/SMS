import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import { Role } from '../common/constants';
import { Paginated } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto, ListStudentsQueryDto } from './dto/students.dto';

const studentInclude = { class: true, user: true } as const;
type StudentRow = Prisma.StudentGetPayload<{ include: typeof studentInclude }>;

export interface StudentView {
  id: string;
  studentCode: string;
  fullName: string;
  dob: string;
  gender: string;
  phone: string | null;
  address: string | null;
  status: string;
  email: string;
  class: { id: string; code: string };
}

function toStudentView(s: StudentRow): StudentView {
  return {
    id: s.id,
    studentCode: s.studentCode,
    fullName: s.fullName,
    dob: s.dob.toISOString().slice(0, 10),
    gender: s.gender,
    phone: s.phone,
    address: s.address,
    status: s.status,
    email: s.user.email,
    class: { id: s.class.id, code: s.class.code },
  };
}

/** Mật khẩu mặc định của SV = ngày sinh dạng ddmmyyyy (giống seed). */
function dobPassword(dob: Date): string {
  const d = String(dob.getUTCDate()).padStart(2, '0');
  const m = String(dob.getUTCMonth() + 1).padStart(2, '0');
  return `${d}${m}${dob.getUTCFullYear()}`;
}

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  /** US01 — Tạo tài khoản STUDENT + hồ sơ SV trong cùng 1 transaction. */
  async create(dto: CreateStudentDto): Promise<StudentView> {
    const dob = new Date(`${dto.dob}T00:00:00Z`);
    if (Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== dto.dob) {
      throw new BadRequestException({
        error: 'VALIDATION_ERROR',
        message: 'Ngày sinh không hợp lệ',
      });
    }
    if (dob >= new Date()) {
      throw new BadRequestException({
        error: 'VALIDATION_ERROR',
        message: 'Ngày sinh phải trước ngày hôm nay',
      });
    }
    const email = `${dto.studentCode.toLowerCase()}@sms.edu.vn`;
    const passwordHash = await argon2.hash(dobPassword(dob));

    const student = await this.prisma.$transaction(async (tx) => {
      const cls = await tx.class.findUnique({ where: { id: dto.classId } });
      if (!cls) {
        throw new BadRequestException({ error: 'VALIDATION_ERROR', message: 'Lớp không tồn tại' });
      }
      // Email sinh từ mã SV → trùng email cũng là trùng mã SV.
      const [byCode, byEmail] = await Promise.all([
        tx.student.findUnique({ where: { studentCode: dto.studentCode } }),
        tx.user.findUnique({ where: { email } }),
      ]);
      if (byCode || byEmail) {
        throw new ConflictException({
          error: 'STUDENT_CODE_EXISTS',
          message: 'Mã sinh viên đã tồn tại',
        });
      }

      const user = await tx.user.create({ data: { email, passwordHash, role: Role.STUDENT } });
      return tx.student.create({
        data: {
          studentCode: dto.studentCode,
          fullName: dto.fullName,
          dob,
          gender: dto.gender,
          phone: dto.phone || null,
          address: dto.address || null,
          classId: dto.classId,
          userId: user.id,
        },
        include: studentInclude,
      });
    });
    return toStudentView(student);
  }

  /** US03 — Tìm theo mã SV hoặc họ tên, có phân trang. */
  async list(q: ListStudentsQueryDto): Promise<Paginated<StudentView>> {
    const search = q.search?.trim();
    const where: Prisma.StudentWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { studentCode: { contains: search.toUpperCase() } },
          { fullName: { contains: search } },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        include: studentInclude,
        orderBy: { studentCode: 'asc' },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.student.count({ where }),
    ]);
    return { data: rows.map(toStudentView), meta: { page: q.page, limit: q.limit, total } };
  }

  /** US03 — Xem chi tiết 1 sinh viên. */
  async findOne(id: string): Promise<StudentView> {
    const s = await this.prisma.student.findFirst({
      where: { id, deletedAt: null },
      include: studentInclude,
    });
    if (!s) {
      throw new NotFoundException({ error: 'NOT_FOUND', message: 'Không tìm thấy sinh viên' });
    }
    return toStudentView(s);
  }
}
