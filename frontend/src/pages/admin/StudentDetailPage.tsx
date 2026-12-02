import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api, getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { GENDER_LABEL, type Student } from '@/types/api';

/** US03 — Xem chi tiết hồ sơ sinh viên (chỉ đọc). */
export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const student = useQuery({
    queryKey: ['students', id],
    queryFn: async () => (await api.get<Student>(`/students/${id}`)).data,
  });
  const s = student.data;

  const rows: [string, string][] = s
    ? [
        ['Mã sinh viên', s.studentCode],
        ['Họ tên', s.fullName],
        ['Ngày sinh', formatDate(s.dob)],
        ['Giới tính', GENDER_LABEL[s.gender] ?? s.gender],
        ['Lớp', s.class.code],
        ['Email đăng nhập', s.email],
        ['Số điện thoại', s.phone ?? '—'],
        ['Địa chỉ', s.address ?? '—'],
      ]
    : [];

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Danh sách sinh viên
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Hồ sơ sinh viên</h1>
      </div>

      {student.isLoading && <p className="text-muted-foreground">Đang tải...</p>}
      {student.isError && <Alert>{getErrorMessage(student.error)}</Alert>}

      {s && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-lg">{s.fullName}</CardTitle>
            <Badge variant={s.status === 'ACTIVE' ? 'success' : 'secondary'}>
              {s.status === 'ACTIVE' ? 'Đang học' : s.status}
            </Badge>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[160px_1fr]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
