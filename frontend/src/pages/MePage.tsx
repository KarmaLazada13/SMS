import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth';
import { ROLE_LABEL } from '@/types/api';

export function MePage() {
  const user = useAuthStore((s) => s.user)!;
  const rows: [string, string][] = [
    ['Họ tên', user.fullName],
    ['Email', user.email],
    ...(user.code ? ([['Mã', user.code]] as [string, string][]) : []),
  ];

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Tài khoản của tôi</h1>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-lg">Thông tin tài khoản</CardTitle>
          <Badge>{ROLE_LABEL[user.role]}</Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[120px_1fr]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
