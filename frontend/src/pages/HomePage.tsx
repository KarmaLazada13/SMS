import { Link } from 'react-router-dom';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMenuForRole } from '@/config/menu';
import { useAuthStore } from '@/stores/auth';
import { ROLE_LABEL } from '@/types/api';

export function HomePage() {
  const user = useAuthStore((s) => s.user)!;
  const shortcuts = getMenuForRole(user.role).filter((m) => m.to !== '/');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Xin chào, {user.fullName}</h1>
        <p className="text-muted-foreground">
          Bạn đang đăng nhập với vai trò {ROLE_LABEL[user.role]}.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}>
            <Card className="transition-colors hover:border-primary">
              <CardHeader className="flex-row items-center gap-3">
                <Icon className="h-6 w-6 text-primary" aria-hidden />
                <div>
                  <CardTitle className="text-base">{label}</CardTitle>
                  <CardDescription>Mở {label.toLowerCase()}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
