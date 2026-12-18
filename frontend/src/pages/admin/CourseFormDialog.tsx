import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getErrorMessage } from '@/lib/api';
import type { Course } from '@/types/api';

const schema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã học phần')
    .regex(/^[A-Za-z0-9]{2,20}$/, 'Mã học phần gồm 2–20 chữ cái không dấu hoặc chữ số'),
  name: z
    .string()
    .trim()
    .min(2, 'Tên học phần phải có ít nhất 2 ký tự')
    .max(200, 'Tên học phần tối đa 200 ký tự'),
  credits: z.coerce
    .number({ invalid_type_error: 'Vui lòng nhập số tín chỉ' })
    .int('Số tín chỉ phải là số nguyên')
    .min(1, 'Số tín chỉ từ 1 đến 10')
    .max(10, 'Số tín chỉ từ 1 đến 10'),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  /** null = thêm mới; có giá trị = sửa học phần đó. */
  course: Course | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/** US04 — Form thêm / sửa học phần trong hộp thoại. */
function CourseForm({ course, onClose, onSaved }: Props) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: course
      ? { code: course.code, name: course.name, credits: course.credits }
      : { code: '', name: '', credits: 3 },
  });

  const save = useMutation({
    mutationFn: (v: FormValues) =>
      course ? api.patch(`/courses/${course.id}`, v) : api.post('/courses', v),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      onSaved(course ? 'Cập nhật học phần thành công' : 'Thêm học phần thành công');
    },
  });

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit((v) => save.mutate(v))} noValidate>
      {save.isError && <Alert>{getErrorMessage(save.error)}</Alert>}

      <div className="flex flex-col gap-2">
        <Label htmlFor="code">Mã học phần *</Label>
        <Input
          id="code"
          placeholder="VD: IT004"
          aria-invalid={!!errors.code}
          {...register('code')}
        />
        {errors.code && <p className="text-sm text-destructive">{errors.code.message}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Tên học phần *</Label>
        <Input id="name" aria-invalid={!!errors.name} {...register('name')} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="credits">Số tín chỉ *</Label>
        <Input
          id="credits"
          type="number"
          min={1}
          max={10}
          aria-invalid={!!errors.credits}
          {...register('credits')}
        />
        {errors.credits && <p className="text-sm text-destructive">{errors.credits.message}</p>}
      </div>
      {!course && (
        <p className="text-sm text-muted-foreground">
          Hệ thống tự mở lớp học phần &lt;mã&gt;-01 ở học kỳ HK1-2026, sĩ số tối đa 50.
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Đang lưu...' : 'Lưu'}
        </Button>
      </div>
    </form>
  );
}

export function CourseFormDialog({ open, ...props }: Props & { open: boolean }) {
  return (
    <Dialog
      open={open}
      onClose={props.onClose}
      title={props.course ? `Sửa học phần ${props.course.code}` : 'Thêm học phần'}
    >
      {/* key → mở lại hộp thoại là form mới, không giữ dữ liệu cũ */}
      <CourseForm key={props.course?.id ?? 'new'} {...props} />
    </Dialog>
  );
}
