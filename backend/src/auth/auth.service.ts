import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { ErrorCode } from '../common/constants';
import { JwtPayload } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { profileInclude, toUserView, UserView } from './user-view';

export interface LoginResult {
  accessToken: string;
  user: UserView;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: profileInclude,
    });

    // Cùng một thông báo cho "sai email" và "sai mật khẩu" để không lộ email nào tồn tại.
    const ok = user ? await argon2.verify(user.passwordHash, password) : false;
    if (!user || !ok) {
      throw new UnauthorizedException({
        error: ErrorCode.INVALID_CREDENTIALS,
        message: 'Email hoặc mật khẩu không đúng',
      });
    }
    if (!user.isActive) {
      throw new ForbiddenException({
        error: ErrorCode.ACCOUNT_DISABLED,
        message: 'Tài khoản đã bị vô hiệu hóa, vui lòng liên hệ quản trị viên',
      });
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role as JwtPayload['role'],
    };
    return { accessToken: await this.jwt.signAsync(payload), user: toUserView(user) };
  }
}
