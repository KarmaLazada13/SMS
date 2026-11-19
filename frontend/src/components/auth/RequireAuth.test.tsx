import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '@/lib/api';
import { TOKEN_KEY } from '@/stores/auth';
import { loginAs, renderApp } from '@/test/utils';

describe('US14 — Chặn trang theo đăng nhập và vai trò', () => {
  it('chưa đăng nhập vào trang chủ → chuyển về trang đăng nhập', async () => {
    renderApp('/');
    expect(await screen.findByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument();
  });

  it('Sinh viên mở /admin/users → trang "Không có quyền truy cập"', async () => {
    loginAs('STUDENT');
    renderApp('/admin/users');
    expect(await screen.findByText('Không có quyền truy cập')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Menu chính' })).not.toHaveTextContent(
      'Quản lý tài khoản',
    );
  });

  it('Admin mở /admin/users → thấy trang quản lý tài khoản', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      data: { data: [], meta: { page: 1, limit: 10, total: 0 } },
    });
    loginAs('ADMIN');
    renderApp('/admin/users');
    expect(await screen.findByRole('heading', { name: 'Quản lý tài khoản' })).toBeInTheDocument();
  });
});

describe('US15 — Đăng xuất', () => {
  it('bấm Đăng xuất → xóa token, về trang đăng nhập, không vào lại được trang trong', async () => {
    vi.spyOn(api, 'post').mockResolvedValue({ data: undefined });
    loginAs('LECTURER');
    renderApp('/me');
    await userEvent.click(await screen.findByRole('button', { name: /Đăng xuất/ }));

    expect(await screen.findByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(api.post).toHaveBeenCalledWith('/auth/logout');
  });

  it('server lỗi khi đăng xuất vẫn đăng xuất phía client', async () => {
    vi.spyOn(api, 'post').mockRejectedValue(new Error('network'));
    loginAs('STUDENT');
    renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: /Đăng xuất/ }));
    expect(await screen.findByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
