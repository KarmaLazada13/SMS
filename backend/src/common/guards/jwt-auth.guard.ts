import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { ErrorCode, Role } from '../constants';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

/**
 * Guard toàn cục: mọi route đều cần access token hợp lệ, trừ route có @Public().
 * Kiểm tra lại DB để tài khoản bị vô hiệu hóa không dùng tiếp token cũ.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest();
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) throw this.unauthorized('Bạn chưa đăng nhập');

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw this.unauthorized('Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) throw this.unauthorized('Tài khoản không còn hiệu lực');

    req.user = { id: user.id, email: user.email, role: user.role as Role };
    return true;
  }

  private unauthorized(message: string) {
    return new UnauthorizedException({ error: ErrorCode.UNAUTHORIZED, message });
  }
}
