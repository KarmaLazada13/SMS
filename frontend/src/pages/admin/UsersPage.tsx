import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api, getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { ROLE_LABEL, type Paginated, type Role, type User } from '@/types/api';

const LIMIT = 10;

/** US14 — Admin quản lý tài khoản (xem, lọc, kích hoạt/vô hiệu hóa). */
export function UsersPage() {
  const me = useAuthStore((s) => s.user)!;
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [page, setPage] = useState(1);

  const params = { page, limit: LIMIT, ...(search && { search }), ...(role && { role }) };
  const users = useQuery({
    queryKey: ['users', params],
    queryFn: async () => (await api.get<Paginated<User>>('/users', { params })).data,
    placeholderData: keepPreviousData,
  });

  const toggle = useMutation({
    mutationFn: (u: User) => api.patch(`/users/${u.id}/status`, { isActive: !u.isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const total = users.data?.meta.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Quản lý tài khoản</h1>

      <form onSubmit={onSearch} className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Tìm theo email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="sm:max-w-xs"
          aria-label="Tìm theo email"
        />
        <select
          className="h-10 rounded-md border border-input bg-card px-3 text-sm"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as Role | '');
            setPage(1);
          }}
          aria-label="Lọc theo vai trò"
        >
          <option value="">Tất cả vai trò</option>
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" aria-hidden /> Tìm
        </Button>
      </form>

      {(users.isError || toggle.isError) && (
        <Alert>{getErrorMessage(users.error ?? toggle.error)}</Alert>
      )}

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Họ tên</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Vai trò</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.isLoading && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    Đang tải...
                  </td>
                </tr>
              )}
              {users.data?.data.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    Không có tài khoản phù hợp
                  </td>
                </tr>
              )}
              {users.data?.data.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium">{u.fullName}</div>
                    {u.code && <div className="text-xs text-muted-foreground">{u.code}</div>}
                  </td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{ROLE_LABEL[u.role]}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? 'success' : 'destructive'}>
                      {u.isActive ? 'Hoạt động' : 'Vô hiệu hóa'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== me.id && (
                      <Button
                        size="sm"
                        variant={u.isActive ? 'outline' : 'secondary'}
                        disabled={toggle.isPending}
                        onClick={() => toggle.mutate(u)}
                      >
                        {u.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Tổng: {total} tài khoản</span>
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
