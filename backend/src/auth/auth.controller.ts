import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** US13 — Đăng nhập, trả access token (hạn 1 ngày). */
  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  /**
   * US15 — Đăng xuất. Token là stateless nên phía client tự xóa token;
   * endpoint này để client gọi cho thống nhất và kiểm tra token còn hợp lệ.
   */
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(204)
  logout(): void {}
}
