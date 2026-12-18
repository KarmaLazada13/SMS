import { getMenuForRole } from './menu';

describe('US14 — menu theo vai trò', () => {
  const paths = (role: Parameters<typeof getMenuForRole>[0]) =>
    getMenuForRole(role).map((m) => m.to);

  it('Admin thấy mục Quản lý tài khoản', () => {
    expect(paths('ADMIN')).toContain('/admin/users');
  });

  it.each(['LECTURER', 'STUDENT'] as const)('%s không thấy mục Quản lý tài khoản', (role) => {
    expect(paths(role)).not.toContain('/admin/users');
  });

  it.each(['/admin/students', '/admin/courses'])('chỉ Admin thấy mục %s', (path) => {
    expect(paths('ADMIN')).toContain(path);
    expect(paths('LECTURER')).not.toContain(path);
    expect(paths('STUDENT')).not.toContain(path);
  });

  it('mọi vai trò đều có Trang chủ và Tài khoản của tôi', () => {
    for (const role of ['ADMIN', 'LECTURER', 'STUDENT'] as const) {
      expect(paths(role)).toEqual(expect.arrayContaining(['/', '/me']));
    }
  });
});
