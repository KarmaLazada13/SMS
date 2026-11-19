import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import type { Role, User } from '@/types/api';
import { ForbiddenPage } from '@/pages/ForbiddenPage';

function FullScreenLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      Đang tải...
    </div>
  );
}

/**
 * US14/US15 — Chặn trang cần đăng nhập.
 * Chưa có token → về /login. Có token nhưng chưa có user (vừa F5) → gọi /me để khôi phục phiên.
 */
export function RequireAuth() {
  const location = useLocation();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const me = useQuery({
    queryKey: ['me', token],
    queryFn: async () => (await api.get<User>('/me')).data,
    enabled: !!token && !user,
    retry: false,
  });

  useEffect(() => {
    if (me.data) setUser(me.data);
  }, [me.data, setUser]);

  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user) return <FullScreenLoading />;
  return <Outlet />;
}

/** US14 — Chặn trang theo vai trò (dùng bên trong RequireAuth). */
export function RequireRole({ roles }: { roles: Role[] }) {
  const user = useAuthStore((s) => s.user);
  if (!user || !roles.includes(user.role)) return <ForbiddenPage />;
  return <Outlet />;
}
