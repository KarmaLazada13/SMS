import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '@/lib/api';
import { loginAs, renderApp } from '@/test/utils';
import type { Student } from '@/types/api';

const SV001: Student = {
  id: 'st-1',
  studentCode: 'SV001',
  fullName: 'Lê Minh Châu',
  dob: '2004-03-15',
  gender: 'FEMALE',
  phone: '0900000001',
  address: 'TP. Hồ Chí Minh',
  status: 'ACTIVE',
  email: 'sv001@sms.edu.vn',
  class: { id: 'cl-1', code: 'CNTT-K20' },
};

describe('US03 — Tìm kiếm / xem sinh viên', () => {
  it('hiện bảng; tìm kiếm gửi từ khóa và về trang 1', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({
      data: { data: [SV001], meta: { page: 1, limit: 10, total: 1 } },
    });
    loginAs('ADMIN');
    renderApp('/admin/students');

    expect(await screen.findByText('Lê Minh Châu')).toBeInTheDocument();
    expect(screen.getByText('15/03/2004')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Tìm theo mã SV hoặc họ tên'), ' châu ');
    await userEvent.click(screen.getByRole('button', { name: /Tìm/ }));
    expect(get).toHaveBeenLastCalledWith('/students', {
      params: { page: 1, limit: 10, search: 'châu' },
    });
  });

  it('bấm 1 dòng → mở trang chi tiết (chỉ đọc)', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url: string) =>
      url === '/students'
        ? { data: { data: [SV001], meta: { page: 1, limit: 10, total: 1 } } }
        : { data: SV001 },
    );
    loginAs('ADMIN');
    renderApp('/admin/students');
    await userEvent.click(await screen.findByText('Lê Minh Châu'));

    expect(await screen.findByRole('heading', { name: 'Hồ sơ sinh viên' })).toBeInTheDocument();
    expect(screen.getByText('sv001@sms.edu.vn')).toBeInTheDocument();
    expect(screen.getByText('Nữ')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/students/st-1');
  });

  it('Giảng viên mở /admin/students → không có quyền truy cập', async () => {
    loginAs('LECTURER');
    renderApp('/admin/students');
    expect(await screen.findByText('Không có quyền truy cập')).toBeInTheDocument();
  });
});
