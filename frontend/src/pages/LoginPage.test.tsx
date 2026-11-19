import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { api } from '@/lib/api';
import { TOKEN_KEY } from '@/stores/auth';
import { demoUser, renderApp } from '@/test/utils';

describe('US13 — Trang đăng nhập', () => {
  it('bỏ trống → hiện lỗi validate, không gọi API', async () => {
    const post = vi.spyOn(api, 'post');
    renderApp('/login');
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByText('Vui lòng nhập email')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it('đúng thông tin → lưu token, vào trang chủ, thấy menu theo vai trò', async () => {
    vi.spyOn(api, 'post').mockResolvedValue({
      data: { accessToken: 'tok', user: demoUser('ADMIN') },
    });
    renderApp('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'admin@sms.edu.vn');
    await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Admin@123');
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByText(/Xin chào/)).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('tok');
    const nav = screen.getByRole('navigation', { name: 'Menu chính' });
    expect(nav).toHaveTextContent('Quản lý tài khoản');
  });

  it('sai thông tin → hiện thông báo lỗi từ server', async () => {
    const headers = new AxiosHeaders();
    vi.spyOn(api, 'post').mockRejectedValue(
      new AxiosError('401', 'ERR_BAD_REQUEST', { headers }, null, {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers },
        data: {
          statusCode: 401,
          error: 'INVALID_CREDENTIALS',
          message: 'Email hoặc mật khẩu không đúng',
        },
      }),
    );
    renderApp('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'admin@sms.edu.vn');
    await userEvent.type(screen.getByLabelText('Mật khẩu'), 'sai');
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không đúng');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
