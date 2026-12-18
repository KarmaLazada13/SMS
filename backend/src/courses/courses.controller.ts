import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/constants';
import { Roles } from '../common/decorators/roles.decorator';
import { CoursesService } from './courses.service';
import { CreateCourseDto, ListCoursesQueryDto, UpdateCourseDto } from './dto/courses.dto';

/** Quản lý học phần — chỉ Admin. */
@ApiTags('courses')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('courses')
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}

  /** US04 — Danh sách học phần (kèm lớp học phần và sĩ số). */
  @Get()
  list(@Query() q: ListCoursesQueryDto) {
    return this.courses.list(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.courses.findOne(id);
  }

  /** US04 — Tạo học phần (tự mở 1 lớp học phần, sĩ số 50). */
  @Post()
  create(@Body() dto: CreateCourseDto) {
    return this.courses.create(dto);
  }

  /** US04 — Cập nhật học phần. */
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCourseDto) {
    return this.courses.update(id, dto);
  }
}
