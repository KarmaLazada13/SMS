import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { api } from '@/lib/api';
import { loginAs, renderApp } from '@/test/utils';
import type { Course, Student } from '@/types/api';

const COURSE: Course = {
  id: 'c1',
  code: 'IT001',
  name: 'Nhập môn lập trình',
  credits: 3,
  section: {
    id: 's1',
    sectionCode: 'IT001-01',
    semesterCode: 'HK1-2026',
    capacity: 50,
    enrolledCount: 1,
  },
};

const SV002 = {
  id: 'st-2',
  studentCode: 'SV002',
  fullName: 'Phạm Quốc Dũng',
  class: { id: 'cl-1', code: 'CNTT-K20' },
} as Student;

function mockGets() {
  vi.spyOn(api, 'get').mockImplementation(async (url: string) => {
    if (url === '/courses/c1') return { data: COURSE };
    if (url === '/sections/s1/enrollments') {
      return {
        data: {
          data: [
            {
              id: 'e1',
              sectionId: 's1',
              status: 'ENROLLED',
              createdAt: '2026-12-01T03:00:00.000Z',
              student: {
                id: 'st-1',
                studentCode: 'SV001',
                fullName: 'Lê Minh Châu',
                classCode: 'CNTT-K20',
              },
            },
          ],
          meta: { page: 1, limit: 100, total: 1 },
        },
      };
    }
    return { data: { data: [SV002], meta: { page: 1, limit: 10, total: 1 } } };
  });
}

describe('US07 — Ghi danh sinh viên vào học phần', () => {
  it('hiện thông tin học phần, sĩ số x/50 và danh sách đã ghi danh', async () => {
    mockGets();
    loginAs('ADMIN');
    renderApp('/admin/courses/c1');
    expect(
      await screen.findByRole('heading', { name: 'IT001 – Nhập môn lập trình' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1/50')).toBeInTheDocument();
    expect(await screen.findByText('Lê Minh Châu')).toBeInTheDocument();
  });

  it('chọn SV + bấm Ghi danh → gọi POST /enrollments, báo thành công', async () => {
    mockGets();
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });
    loginAs('ADMIN');
    renderApp('/admin/courses/c1');
    await screen.findByRole('option', { name: /SV002/ });
    await userEvent.selectOptions(screen.getByLabelText('Sinh viên'), 'st-2');
    await userEvent.click(screen.getByRole('button', { name: /Ghi danh/ }));

    expect(
      await screen.findByText('Ghi danh thành công: SV002 – Phạm Quốc Dũng'),
    ).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith('/enrollments', { studentId: 'st-2', sectionId: 's1' });
  });

  it('ghi danh trùng → hiện "Sinh viên đã được ghi danh vào học phần này"', async () => {
    mockGets();
    const headers = new AxiosHeaders();
    vi.spyOn(api, 'post').mockRejectedValue(
      new AxiosError('409', 'ERR_BAD_REQUEST', { headers }, null, {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers },
        data: {
          statusCode: 409,
          error: 'ALREADY_ENROLLED',
          message: 'Sinh viên đã được ghi danh vào học phần này',
        },
      }),
    );
    loginAs('ADMIN');
    renderApp('/admin/courses/c1');
    await screen.findByRole('option', { name: /SV002/ });
    await userEvent.selectOptions(screen.getByLabelText('Sinh viên'), 'st-2');
    await userEvent.click(screen.getByRole('button', { name: /Ghi danh/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sinh viên đã được ghi danh vào học phần này',
    );
  });
});
