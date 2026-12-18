import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export const GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const;

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/** US01 — Tạo hồ sơ sinh viên. */
export class CreateStudentDto {
  @ApiProperty({ example: 'SV006' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'Vui lòng nhập mã sinh viên' })
  @Matches(/^[A-Z0-9]{3,20}$/, {
    message: 'Mã sinh viên gồm 3–20 chữ cái không dấu hoặc chữ số',
  })
  studentCode!: string;

  @ApiProperty({ example: 'Nguyễn Văn Bình' })
  @Transform(trim)
  @IsString({ message: 'Vui lòng nhập họ tên' })
  @MinLength(2, { message: 'Họ tên phải có ít nhất 2 ký tự' })
  @MaxLength(100, { message: 'Họ tên tối đa 100 ký tự' })
  fullName!: string;

  @ApiProperty({ example: '2004-05-20', description: 'Ngày sinh dạng YYYY-MM-DD' })
  @IsString({ message: 'Vui lòng nhập ngày sinh' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Ngày sinh phải có dạng YYYY-MM-DD' })
  dob!: string;

  @ApiProperty({ enum: GENDERS })
  @IsIn(GENDERS, { message: 'Giới tính không hợp lệ' })
  gender!: (typeof GENDERS)[number];

  @ApiProperty()
  @IsUUID('all', { message: 'Vui lòng chọn lớp' })
  classId!: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @Transform(trim)
  @Matches(/^0\d{9,10}$/, { message: 'Số điện thoại phải gồm 10–11 chữ số, bắt đầu bằng 0' })
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255, { message: 'Địa chỉ tối đa 255 ký tự' })
  address?: string;
}

/** US03 — Tìm kiếm sinh viên theo mã hoặc họ tên. */
export class ListStudentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Tìm theo mã SV hoặc họ tên' })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Từ khóa tìm kiếm tối đa 100 ký tự' })
  search?: string;
}
