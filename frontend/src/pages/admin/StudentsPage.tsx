import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Paginated, Student } from '@/types/api';

const LIMIT = 10;

/** US03 — Tìm kiếm / xem danh sách sinh viên (Admin). */
export function StudentsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Thông báo do trang khác gửi qua state (VD: "Tạo sinh viên thành công").
  const [success] = useState((location.state as { success?: string } | null)?.success);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  // Xóa state khỏi lịch sử để F5 không hiện lại thông báo cũ.
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const params = { page, limit: LIMIT, ...(search && { search }) };
  const students = useQuery({
    queryKey: ['students', params],
    queryFn: async () => (await api.get<Paginated<Student>>('/students', { params })).data,
    placeholderData: keepPreviousData,
  });

  const total = students.data?.meta.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Sinh viên</h1>
        <Button onClick={() => navigate('/admin/students/new')}>
          <Plus className="h-4 w-4" aria-hidden /> Thêm sinh viên
        </Button>
      </div>

      {success && (
        <Alert className="border-emerald-300 bg-emerald-50 text-emerald-800">{success}</Alert>
      )}
      <form onSubmit={onSearch} className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Tìm theo mã SV hoặc họ tên..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="sm:max-w-xs"
          aria-label="Tìm theo mã SV hoặc họ tên"
        />
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" aria-hidden /> Tìm
        </Button>
      </form>

      {students.isError && <Alert>{getErrorMessage(students.error)}</Alert>}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Mã SV</th>
                <th className="px-4 py-3 font-medium">Họ tên</th>
                <th className="px-4 py-3 font-medium">Lớp</th>
                <th className="px-4 py-3 font-medium">Ngày sinh</th>
              </tr>
            </thead>
            <tbody>
              {students.isLoading && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                    Đang tải...
                  </td>
                </tr>
              )}
              {students.data?.data.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                    Không có sinh viên phù hợp
                  </td>
                </tr>
              )}
              {students.data?.data.map((s) => (
                <tr
                  key={s.id}
                  className="cursor-pointer border-b last:border-0 hover:bg-muted/50"
                  tabIndex={0}
                  onClick={() => navigate(`/admin/students/${s.id}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/admin/students/${s.id}`)}
                >
                  <td className="px-4 py-3 font-medium">{s.studentCode}</td>
                  <td className="px-4 py-3">{s.fullName}</td>
                  <td className="px-4 py-3">{s.class.code}</td>
                  <td className="px-4 py-3">{formatDate(s.dob)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Tổng: {total} sinh viên</span>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Trước
          </Button>
          <span>
            Trang {page}/{totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau
          </Button>
        </div>
      </div>
    </div>
  );
}
