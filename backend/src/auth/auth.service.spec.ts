import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

/** US13 — Đăng nhập: tiêu chí chấp nhận ở tầng service. */
describe('AuthService.login (US13)', () => {
  const jwt = new JwtService({ secret: 'test-secret', signOptions: { expiresIn: '1d' } });
  const findUnique = jest.fn();
  const prisma = { user: { findUnique } } as unknown as PrismaService;
  const service = new AuthService(prisma, jwt);
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await argon2.hash('Admin@123');
  });

  const user = (overrides = {}) => ({
    id: 'u1',
    email: 'admin@sms.edu.vn',
    passwordHash,
    role: 'ADMIN',
    isActive: true,
    student: null,
    lecturer: null,
    ...overrides,
  });

  beforeEach(() => findUnique.mockReset());

  it('đúng email + mật khẩu → trả access token và thông tin user', async () => {
    findUnique.mockResolvedValue(user());
    const res = await service.login('Admin@SMS.edu.vn ', 'Admin@123');

    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: 'admin@sms.edu.vn' } }),
    );
    const payload = jwt.verify(res.accessToken);
    expect(payload).toMatchObject({ sub: 'u1', role: 'ADMIN' });
    expect(res.user).toEqual({
      id: 'u1',
      email: 'admin@sms.edu.vn',
      role: 'ADMIN',
      isActive: true,
      fullName: 'Quản trị viên',
      code: null,
    });
  });

  it('không bao giờ trả về passwordHash', async () => {
    findUnique.mockResolvedValue(user());
    const res = await service.login('admin@sms.edu.vn', 'Admin@123');
    expect(JSON.stringify(res)).not.toContain('passwordHash');
  });

  it('sai mật khẩu → 401 INVALID_CREDENTIALS', async () => {
    findUnique.mockResolvedValue(user());
    await expect(service.login('admin@sms.edu.vn', 'sai')).rejects.toMatchObject({
      status: 401,
      response: { error: 'INVALID_CREDENTIALS' },
    });
  });

  it('email không tồn tại → cùng lỗi 401 INVALID_CREDENTIALS (không lộ email)', async () => {
    findUnique.mockResolvedValue(null);
    await expect(service.login('khongco@sms.edu.vn', 'x')).rejects.toMatchObject({
      status: 401,
      response: { error: 'INVALID_CREDENTIALS' },
    });
  });

  it('tài khoản bị vô hiệu hóa → 403 ACCOUNT_DISABLED', async () => {
    findUnique.mockResolvedValue(user({ isActive: false }));
    await expect(service.login('admin@sms.edu.vn', 'Admin@123')).rejects.toMatchObject({
      status: 403,
      response: { error: 'ACCOUNT_DISABLED' },
    });
  });

  it('SV đăng nhập → fullName và mã SV lấy từ hồ sơ', async () => {
    findUnique.mockResolvedValue(
      user({ role: 'STUDENT', student: { fullName: 'Lê Minh Châu', studentCode: 'SV001' } }),
    );
    const res = await service.login('sv001@sms.edu.vn', 'Admin@123');
    expect(res.user).toMatchObject({ role: 'STUDENT', fullName: 'Lê Minh Châu', code: 'SV001' });
  });
});
