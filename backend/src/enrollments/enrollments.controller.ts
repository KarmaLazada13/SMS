import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/constants';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateEnrollmentDto, ListEnrollmentsQueryDto } from './dto/enrollments.dto';
import { EnrollmentsService } from './enrollments.service';

/** Ghi danh — chỉ Admin. */
@ApiTags('enrollments')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller()
export class EnrollmentsController {
  constructor(private readonly enrollments: EnrollmentsService) {}

  /** US07 — Ghi danh sinh viên vào lớp học phần. */
  @Post('enrollments')
  enroll(@Body() dto: CreateEnrollmentDto) {
    return this.enrollments.enroll(dto);
  }

  /** US07 — Sinh viên đã ghi danh vào lớp học phần. */
  @Get('sections/:id/enrollments')
  listBySection(@Param('id', ParseUUIDPipe) id: string, @Query() q: ListEnrollmentsQueryDto) {
    return this.enrollments.listBySection(id, q);
  }
}
