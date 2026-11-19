import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../constants';
import { RolesGuard } from './roles.guard';

/** US14 — Phân quyền theo vai trò. */
describe('RolesGuard (US14)', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  const ctx = (role?: Role): ExecutionContext =>
    ({
      getHandler: () => null,
      getClass: () => null,
      switchToHttp: () => ({ getRequest: () => ({ user: role ? { id: 'u', role } : undefined }) }),
    }) as unknown as ExecutionContext;

  const requireRoles = (roles?: Role[]) =>
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);

  afterEach(() => jest.restoreAllMocks());

  it('route không khai báo @Roles → mọi người đã đăng nhập đều vào được', () => {
    requireRoles(undefined);
    expect(guard.canActivate(ctx(Role.STUDENT))).toBe(true);
  });

  it('đúng vai trò → cho phép', () => {
    requireRoles([Role.ADMIN]);
    expect(guard.canActivate(ctx(Role.ADMIN))).toBe(true);
  });

  it('route nhiều vai trò → vai trò nằm trong danh sách được phép', () => {
    requireRoles([Role.ADMIN, Role.LECTURER]);
    expect(guard.canActivate(ctx(Role.LECTURER))).toBe(true);
  });

  it.each([Role.LECTURER, Role.STUDENT])('%s gọi route chỉ dành cho ADMIN → 403', (role) => {
    requireRoles([Role.ADMIN]);
    expect(() => guard.canActivate(ctx(role))).toThrow(ForbiddenException);
  });

  it('không có user trong request → 403', () => {
    requireRoles([Role.ADMIN]);
    expect(() => guard.canActivate(ctx(undefined))).toThrow(ForbiddenException);
  });
});
