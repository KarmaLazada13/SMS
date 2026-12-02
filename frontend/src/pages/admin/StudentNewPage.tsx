import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, getErrorMessage } from '@/lib/api';
import { GENDER_LABEL, type ClassItem, type Gender, type Student } from '@/types/api';

const today = () => new Date().toISOString().slice(0, 10);

const schema = z.object({
  studentCode: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã sinh viên')
    .regex(/^[A-Za-z0-9]{3,20}$/, 'Mã sinh viên gồm 3–20 chữ cái không dấu hoặc chữ số'),
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  dob: z
    .string()
    .min(1, 'Vui lòng nhập ngày sinh')
    .refine((v) => v < today(), 'Ngày sinh phải trước ngày hôm nay'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], {
    errorMap: () => ({ message: 'Vui lòng chọn giới tính' }),
  }),
  classId: z.string().min(1, 'Vui lòng chọn lớp'),
  phone: z
    .string()
    .trim()
    .regex(/^(0\d{9,10})?$/, 'Số điện thoại phải gồm 10–11 chữ số, bắt đầu bằng 0'),
  address: z.string().trim().max(255, 'Địa chỉ tối đa 255 ký tự'),
});
type FormValues = z.infer<typeof schema>;

const selectClass = 'h-10 w-full rounded-md border border-input bg-card px-3 text-sm';

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

/** US01 — Admin tạo hồ sơ sinh viên (kèm tài khoản đăng nhập). */
export function StudentNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const classes = useQuery({
    queryKey: ['classes'],
    queryFn: async () => (await api.get<ClassItem[]>('/classes')).data,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentCode: '',
      fullName: '',
      dob: '',
      gender: '' as Gender,
      classId: '',
      phone: '',
      address: '',
    },
  });

  const create = useMutation({
    mutationFn: async (v: FormValues) =>
      (
        await api.post<Student>('/students', {
          ...v,
          // Trường không bắt buộc để trống thì không gửi.
          phone: v.phone || undefined,
          address: v.address || undefined,
        })
      ).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      navigate('/admin/students', { state: { success: 'Tạo sinh viên thành công' } });
    },
  });

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Danh sách sinh viên
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Thêm sinh viên</h1>
        <p className="text-sm text-muted-foreground">
          Hệ thống tự tạo tài khoản: email = mã SV viết thường + @sms.edu.vn, mật khẩu = ngày sinh
          dạng ddmmyyyy.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={handleSubmit((v) => create.mutate(v))}
            noValidate
          >
            {create.isError && (
              <Alert className="sm:col-span-2">{getErrorMessage(create.error)}</Alert>
            )}

            <Field id="studentCode" label="Mã sinh viên *" error={errors.studentCode?.message}>
              <Input
                id="studentCode"
                placeholder="VD: SV006"
                aria-invalid={!!errors.studentCode}
                {...register('studentCode')}
              />
            </Field>
            <Field id="fullName" label="Họ tên *" error={errors.fullName?.message}>
              <Input id="fullName" aria-invalid={!!errors.fullName} {...register('fullName')} />
            </Field>
            <Field id="dob" label="Ngày sinh *" error={errors.dob?.message}>
              <Input
                id="dob"
                type="date"
                max={today()}
                aria-invalid={!!errors.dob}
                {...register('dob')}
              />
            </Field>
            <Field id="gender" label="Giới tính *" error={errors.gender?.message}>
              <select id="gender" className={selectClass} {...register('gender')}>
                <option value="" disabled>
                  -- Chọn giới tính --
                </option>
                {(Object.keys(GENDER_LABEL) as Gender[]).map((g) => (
                  <option key={g} value={g}>
                    {GENDER_LABEL[g]}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="classId" label="Lớp *" error={errors.classId?.message}>
              <select id="classId" className={selectClass} {...register('classId')}>
                <option value="" disabled>
                  {classes.isLoading ? 'Đang tải...' : '-- Chọn lớp --'}
                </option>
                {classes.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="phone" label="Số điện thoại" error={errors.phone?.message}>
              <Input
                id="phone"
                inputMode="numeric"
                aria-invalid={!!errors.phone}
                {...register('phone')}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="address" label="Địa chỉ" error={errors.address?.message}>
                <Input id="address" aria-invalid={!!errors.address} {...register('address')} />
              </Field>
            </div>

            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? 'Đang lưu...' : 'Tạo sinh viên'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/admin/students')}>
                Hủy
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
