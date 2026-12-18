import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Search, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getErrorMessage } from '@/lib/api';
import type { Course, Enrollment, Paginated, Student } from '@/types/api';

/** US07 — Chi tiết học phần: sĩ số, ghi danh sinh viên, danh sách đã ghi danh (Admin). */
export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [studentId, setStudentId] = useState('');
  const [success, setSuccess] = useState<string>();

  const course = useQuery({
    queryKey: ['courses', id],
    queryFn: async () => (await api.get<Course>(`/courses/${id}`)).data,
  });
  const section = course.data?.section ?? null;

  const enrollments = useQuery({
    queryKey: ['enrollments', section?.id],
    queryFn: async () =>
      (
        await api.get<Paginated<Enrollment>>(`/sections/${section!.id}/enrollments`, {
          params: { limit: 100 },
        })
      ).data,
    enabled: !!section,
  });

  // Ô chọn sinh viên: 10 kết quả đầu theo từ khóa (mã hoặc họ tên).
  const candidates = useQuery({
    queryKey: ['students', { page: 1, limit: 10, search }],
    queryFn: async () =>
      (
        await api.get<Paginated<Student>>('/students', {
          params: { page: 1, limit: 10, ...(search && { search }) },
        })
      ).data,
  });

  const enroll = useMutation({
    mutationFn: () => api.post('/enrollments', { studentId, sectionId: section!.id }),
    onSuccess: () => {
      const picked = candidates.data?.data.find((s) => s.id === studentId);
      setSuccess(
        `Ghi danh thành công${picked ? `: ${picked.studentCode} – ${picked.fullName}` : ''}`,
      );
      setStudentId('');
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: () => setSuccess(undefined),
  });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setStudentId('');
  };

  const isFull = !!section && section.enrolledCount >= section.capacity;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Danh sách học phần
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">
          {course.data ? `${course.data.code} – ${course.data.name}` : 'Học phần'}
        </h1>
      </div>

      {course.isLoading && <p className="text-muted-foreground">Đang tải...</p>}
      {course.isError && <Alert>{getErrorMessage(course.error)}</Alert>}

      {course.data && (
        <Card>
          <CardContent className="grid gap-4 pt-6 sm:grid-cols-4">
            <Info label="Số tín chỉ" value={String(course.data.credits)} />
            <Info label="Lớp học phần" value={section?.sectionCode ?? '—'} />
            <Info label="Học kỳ" value={section?.semesterCode ?? '—'} />
            <Info
              label="Sĩ số"
              value={section ? `${section.enrolledCount}/${section.capacity}` : '—'}
            />
          </CardContent>
        </Card>
      )}

      {course.data && !section && (
        <Alert>Học phần này chưa có lớp học phần nên chưa ghi danh được.</Alert>
      )}

      {section && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ghi danh sinh viên</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {success && (
              <Alert className="border-emerald-300 bg-emerald-50 text-emerald-800">{success}</Alert>
            )}
            {enroll.isError && <Alert>{getErrorMessage(enroll.error)}</Alert>}
            {isFull && <Alert>Lớp học phần đã đủ sĩ số</Alert>}

            <form onSubmit={onSearch} className="flex flex-col gap-2 sm:flex-row">
              <Input
                placeholder="Tìm sinh viên theo mã hoặc họ tên..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="sm:max-w-xs"
                aria-label="Tìm sinh viên để ghi danh"
              />
              <Button type="submit" variant="secondary">
                <Search className="h-4 w-4" aria-hidden /> Tìm
              </Button>
            </form>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-2 sm:max-w-md">
                <Label htmlFor="studentId">Sinh viên</Label>
                <select
                  id="studentId"
                  className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                >
                  <option value="">
                    {candidates.isLoading
                      ? 'Đang tải...'
                      : candidates.data?.data.length
                        ? '-- Chọn sinh viên --'
                        : 'Không tìm thấy sinh viên'}
                  </option>
                  {candidates.data?.data.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentCode} – {s.fullName} ({s.class.code})
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={() => enroll.mutate()}
                disabled={!studentId || enroll.isPending || isFull}
              >
                <UserPlus className="h-4 w-4" aria-hidden />
                {enroll.isPending ? 'Đang ghi danh...' : 'Ghi danh'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {section && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Sinh viên đã ghi danh ({enrollments.data?.meta.total ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            {enrollments.isError && (
              <Alert className="m-4">{getErrorMessage(enrollments.error)}</Alert>
            )}
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-y bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Mã SV</th>
                  <th className="px-4 py-3 font-medium">Họ tên</th>
                  <th className="px-4 py-3 font-medium">Lớp</th>
                  <th className="px-4 py-3 font-medium">Ngày ghi danh</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.isLoading && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                      Đang tải...
                    </td>
                  </tr>
                )}
                {enrollments.data?.data.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                      Chưa có sinh viên ghi danh
                    </td>
                  </tr>
                )}
                {enrollments.data?.data.map((e) => (
                  <tr key={e.id} className="border-b last:border-0">
                    <td className="px-4 py-3 font-medium">{e.student.studentCode}</td>
                    <td className="px-4 py-3">{e.student.fullName}</td>
                    <td className="px-4 py-3">{e.student.classCode}</td>
                    <td className="px-4 py-3">
                      {new Date(e.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
