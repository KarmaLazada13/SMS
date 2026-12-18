import { useQuery } from '@tanstack/react-query';
import { Pencil, Plus, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { api, getErrorMessage } from '@/lib/api';
import type { Course, Paginated } from '@/types/api';
import { CourseFormDialog } from './CourseFormDialog';

/** US04 — Danh sách học phần, thêm / sửa bằng hộp thoại (Admin). */
export function CoursesPage() {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<{ course: Course | null } | null>(null);
  const [success, setSuccess] = useState<string>();

  const courses = useQuery({
    queryKey: ['courses'],
    queryFn: async () =>
      (await api.get<Paginated<Course>>('/courses', { params: { limit: 100 } })).data,
  });

  const openDialog = (course: Course | null) => {
    setSuccess(undefined);
    setDialog({ course });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Học phần</h1>
        <Button onClick={() => openDialog(null)}>
          <Plus className="h-4 w-4" aria-hidden /> Thêm học phần
        </Button>
      </div>

      {success && (
        <Alert className="border-emerald-300 bg-emerald-50 text-emerald-800">{success}</Alert>
      )}
      {courses.isError && <Alert>{getErrorMessage(courses.error)}</Alert>}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Mã HP</th>
                <th className="px-4 py-3 font-medium">Tên học phần</th>
                <th className="px-4 py-3 font-medium">Tín chỉ</th>
                <th className="px-4 py-3 font-medium">Lớp học phần</th>
                <th className="px-4 py-3 font-medium">Sĩ số</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {courses.isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                    Đang tải...
                  </td>
                </tr>
              )}
              {courses.data?.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                    Chưa có học phần
                  </td>
                </tr>
              )}
              {courses.data?.data.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">
                    <Link to={`/admin/courses/${c.id}`} className="text-primary hover:underline">
                      {c.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3">{c.credits}</td>
                  <td className="px-4 py-3">
                    {c.section ? `${c.section.sectionCode} (${c.section.semesterCode})` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {c.section ? `${c.section.enrolledCount}/${c.section.capacity}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openDialog(c)}>
                        <Pencil className="h-3 w-3" aria-hidden /> Sửa
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate(`/admin/courses/${c.id}`)}
                      >
                        <UserPlus className="h-3 w-3" aria-hidden /> Ghi danh
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <CourseFormDialog
        open={dialog !== null}
        course={dialog?.course ?? null}
        onClose={() => setDialog(null)}
        onSaved={(message) => {
          setDialog(null);
          setSuccess(message);
        }}
      />
    </div>
  );
}
