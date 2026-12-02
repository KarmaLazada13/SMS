import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

/** US04 — Tạo học phần. */
export class CreateCourseDto {
  @ApiProperty({ example: 'IT004' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'Vui lòng nhập mã học phần' })
  @Matches(/^[A-Z0-9]{2,20}$/, { message: 'Mã học phần gồm 2–20 chữ cái không dấu hoặc chữ số' })
  code!: string;

  @ApiProperty({ example: 'Lập trình Web' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Vui lòng nhập tên học phần' })
  @MinLength(2, { message: 'Tên học phần phải có ít nhất 2 ký tự' })
  @MaxLength(200, { message: 'Tên học phần tối đa 200 ký tự' })
  name!: string;

  @ApiProperty({ example: 3, minimum: 1, maximum: 10 })
  @Type(() => Number)
  @IsInt({ message: 'Số tín chỉ phải là số nguyên' })
  @Min(1, { message: 'Số tín chỉ từ 1 đến 10' })
  @Max(10, { message: 'Số tín chỉ từ 1 đến 10' })
  credits!: number;
}

/** US04 — Cập nhật học phần (gửi trường nào sửa trường đó). */
export class UpdateCourseDto extends PartialType(CreateCourseDto) {}

export class ListCoursesQueryDto extends PaginationQueryDto {}
