import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

/** US07 — Ghi danh sinh viên vào lớp học phần. */
export class CreateEnrollmentDto {
  @ApiProperty()
  @IsUUID('all', { message: 'Vui lòng chọn sinh viên' })
  studentId!: string;

  @ApiProperty()
  @IsUUID('all', { message: 'Vui lòng chọn lớp học phần' })
  sectionId!: string;
}

export class ListEnrollmentsQueryDto extends PaginationQueryDto {}
