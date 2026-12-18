import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/constants';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateStudentDto, ListStudentsQueryDto } from './dto/students.dto';
import { StudentsService } from './students.service';

/** Quản lý hồ sơ sinh viên — chỉ Admin. */
@ApiTags('students')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('students')
export class StudentsController {
  constructor(private readonly students: StudentsService) {}

  /** US01 — Tạo hồ sơ sinh viên (kèm tài khoản đăng nhập). */
  @Post()
  create(@Body() dto: CreateStudentDto) {
    return this.students.create(dto);
  }

  /** US03 — Tìm kiếm sinh viên (theo mã hoặc họ tên), phân trang. */
  @Get()
  list(@Query() q: ListStudentsQueryDto) {
    return this.students.list(q);
  }

  /** US03 — Xem chi tiết sinh viên. */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.students.findOne(id);
  }
}
