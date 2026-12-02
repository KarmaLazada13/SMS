import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { api } from '@/lib/api';
import { loginAs, renderApp } from '@/test/utils';

const CLASS_ID = '11111111-1111-1111-1111-111111111111';

/** Giả lập GET /classes và GET /students. */
function mockGets() {
  vi.spyOn(api, 'get').mockImplementation(async (url: string) => {
    if (url === '/classes') return { data: [{ id: CLASS_ID, code: 'CNTT-K20', cohort: 'K20' }] };
    return { data: { data: [], meta: { page: 1, limit: 10, total: 0 } } };
  });
}

async function fillForm() {
  await userEvent.type(screen.getByLabelText('Mã sinh viên *'), 'SV006');
  await userEvent.type(screen.getByLabelText('Họ tên *'), 'Nguyễn Văn Bình');
  await userEvent.type(screen.getByLabelText('Ngày sinh *'), '2004-05-20');
  await userEvent.selectOptions(screen.getByLabelText('Giới tính *'), 'MALE');
  await screen.findByRole('option', { name: 'CNTT-K20' });
  await userEvent.selectOptions(screen.getByLabelText('Lớp *'), CLASS_ID);
}

describe('US01 — Tạo hồ sơ sinh viên', () => {
  it('bỏ trống → hiện lỗi validate, không gọi API', async () => {
    mockGets();
    const post = vi.spyOn(api, 'post');
    loginAs('ADMIN');
    renderApp('/admin/students/new');
    await userEvent.click(await screen.findByRole('button', { name: 'Tạo sinh viên' }));

    expect(await screen.findByText('Vui lòng nhập mã sinh viên')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn lớp')).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it('tạo thành công → về danh sách và hiện "Tạo sinh viên thành công"', async () => {
    mockGets();
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });
    loginAs('ADMIN');
    renderApp('/admin/students/new');
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Tạo sinh viên' }));

    expect(await screen.findByText('Tạo sinh viên thành công')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sinh viên' })).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith('/students', {
      studentCode: 'SV006',
      fullName: 'Nguyễn Văn Bình',
      dob: '2004-05-20',
      gender: 'MALE',
      classId: CLASS_ID,
      phone: undefined,
      address: undefined,
    });
  });

  it('trùng mã → hiện "Mã sinh viên đã tồn tại", vẫn ở lại form', async () => {
    mockGets();
    const headers = new AxiosHeaders();
    vi.spyOn(api, 'post').mockRejectedValue(
      new AxiosError('409', 'ERR_BAD_REQUEST', { headers }, null, {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers },
        data: { statusCode: 409, error: 'STUDENT_CODE_EXISTS', message: 'Mã sinh viên đã tồn tại' },
      }),
    );
    loginAs('ADMIN');
    renderApp('/admin/students/new');
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Tạo sinh viên' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Mã sinh viên đã tồn tại');
    expect(screen.getByRole('heading', { name: 'Thêm sinh viên' })).toBeInTheDocument();
  });

  it('Sinh viên mở /admin/students/new → không có quyền truy cập', async () => {
    loginAs('STUDENT');
    renderApp('/admin/students/new');
    expect(await screen.findByText('Không có quyền truy cập')).toBeInTheDocument();
  });
});
