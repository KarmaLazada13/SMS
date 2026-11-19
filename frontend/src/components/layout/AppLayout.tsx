import { useQueryClient } from '@tanstack/react-query';
import { GraduationCap, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getMenuForRole } from '@/config/menu';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { ROLE_LABEL } from '@/types/api';

/** Khung trang sau đăng nhập: sidebar (desktop) / menu trượt (mobile) + nút đăng xuất. */
export function AppLayout() {
  const user = useAuthStore((s) => s.user)!;
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menu = getMenuForRole(user.role);

  // US15 — Đăng xuất: báo server (không bắt buộc thành công), xóa token + cache, về /login.
  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* token đã hết hạn cũng không sao, vẫn đăng xuất phía client */
    }
    logout();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Menu chính">
      {menu.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
            )
          }
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen md:flex">
      {/* Thanh trên cùng cho mobile */}
      <header className="flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
        <div className="flex items-center gap-2 font-semibold">
          <GraduationCap className="h-5 w-5 text-primary" aria-hidden /> SMS
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </header>

      <aside
        className={cn(
          'flex-col gap-6 border-r bg-card p-4 md:sticky md:top-0 md:flex md:h-screen md:w-64',
          open ? 'flex' : 'hidden',
        )}
      >
        <div className="hidden items-center gap-2 px-3 text-lg font-semibold md:flex">
          <GraduationCap className="h-6 w-6 text-primary" aria-hidden /> Quản lý Sinh viên
        </div>
        {nav}
        <div className="mt-auto border-t pt-4">
          <div className="px-3 pb-3">
            <p className="truncate text-sm font-medium">{user.fullName}</p>
            <p className="text-xs text-muted-foreground">{ROLE_LABEL[user.role]}</p>
          </div>
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4" aria-hidden /> Đăng xuất
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
