import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ErrorCode, Role } from '../constants';
import { ROLES_KEY } from '../decorators/roles.decorator';

/** Guard toàn cục (chạy sau JwtAuthGuard): kiểm tra vai trò theo @Roles(). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const user = ctx.switchToHttp().getRequest().user;
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException({
        error: ErrorCode.FORBIDDEN,
        message: 'Bạn không có quyền thực hiện chức năng này',
      });
    }
    return true;
  }
}
