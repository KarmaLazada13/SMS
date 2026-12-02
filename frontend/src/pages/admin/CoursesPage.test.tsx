import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { api } from '@/lib/api';
import { loginAs, renderApp } from '@/test/utils';
import type { Course } from '@/types/api';

const IT001: Course = {
  id: 'c1',
  code: 'IT001',
  name: 'Nhập môn lập trình',
  credits: 3,
  section: {
    id: 's1',
    sectionCode: 'IT001-01',
    semesterCode: 'HK1-2026',
    capacity: 50,
    enrolledCount: 2,
  },
};

function mockList() {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { data: [IT001], meta: { page: 1, limit: 100, total: 1 } },
  });
}

describe('US04 — Tạo / cập nhật học phần', () => {
  it('hiện bảng học phần kèm lớp và sĩ số', async () => {
    mockList();
    loginAs('ADMIN');
    renderApp('/admin/courses');
    expect(await screen.findByText('Nhập môn lập trình')).toBeInTheDocument();
    expect(screen.getByText('IT001-01 (HK1-2026)')).toBeInTheDocument();
    expect(screen.getByText('2/50')).toBeInTheDocument();
  });

  it('thêm học phần → gọi POST, đóng hộp thoại, báo thành công', async () => {
    mockList();
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });
    loginAs('ADMIN');
    renderApp('/admin/courses');
    await userEvent.click(await screen.findByRole('button', { name: /Thêm học phần/ }));
    const dialog = screen.getByRole('dialog', { name: 'Thêm học phần' });
    await userEvent.type(within(dialog).getByLabelText('Mã học phần *'), 'IT004');
    await userEvent.type(within(dialog).getByLabelText('Tên học phần *'), 'Lập trình Web');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Lưu' }));

    expect(await screen.findByText('Thêm học phần thành công')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(post).toHaveBeenCalledWith('/courses', {
      code: 'IT004',
      name: 'Lập trình Web',
      credits: 3,
    });
  });

  it('sửa trùng mã → hiện "Mã học phần đã tồn tại" trong hộp thoại', async () => {
    mockList();
    const headers = new AxiosHeaders();
    vi.spyOn(api, 'patch').mockRejectedValue(
      new AxiosError('409', 'ERR_BAD_REQUEST', { headers }, null, {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers },
        data: { statusCode: 409, error: 'COURSE_CODE_EXISTS', message: 'Mã học phần đã tồn tại' },
      }),
    );
    loginAs('ADMIN');
    renderApp('/admin/courses');
    await userEvent.click(await screen.findByRole('button', { name: /Sửa/ }));
    const dialog = screen.getByRole('dialog', { name: 'Sửa học phần IT001' });
    expect(within(dialog).getByLabelText('Mã học phần *')).toHaveValue('IT001');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Lưu' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Mã học phần đã tồn tại');
  });
});
