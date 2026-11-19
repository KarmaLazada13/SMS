import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { profileInclude, toUserView, UserView } from '../auth/user-view';
import { Role } from '../common/constants';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Paginated } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ListUsersQueryDto, UpdateUserStatusDto } from './dto/users.dto';

/** Quản lý tài khoản — chỉ Admin (US14). */
@ApiTags('users')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query() q: ListUsersQueryDto): Promise<Paginated<UserView>> {
    const where: Prisma.UserWhereInput = {
      ...(q.role && { role: q.role }),
      ...(q.search && { email: { contains: q.search.trim().toLowerCase() } }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: profileInclude,
        orderBy: [{ role: 'asc' }, { email: 'asc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { data: rows.map(toUserView), meta: { page: q.page, limit: q.limit, total } };
  }

  /** Kích hoạt / vô hiệu hóa tài khoản. Admin không tự khóa chính mình. */
  @Patch(':id/status')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() current: AuthUser,
  ): Promise<UserView> {
    if (id === current.id && !dto.isActive) {
      throw new BadRequestException({
        error: 'CANNOT_DISABLE_SELF',
        message: 'Không thể tự vô hiệu hóa tài khoản của mình',
      });
    }
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException({ error: 'NOT_FOUND', message: 'Không tìm thấy tài khoản' });
    }
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: dto.isActive },
      include: profileInclude,
    });
    return toUserView(user);
  }
}
