import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/constants';
import { Roles } from '../common/decorators/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';

/** Danh sách lớp sinh hoạt — dùng cho ô chọn lớp ở form sinh viên (US01). */
@ApiTags('classes')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('classes')
export class ClassesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.class.findMany({
      select: { id: true, code: true, cohort: true },
      orderBy: { code: 'asc' },
    });
  }
}
