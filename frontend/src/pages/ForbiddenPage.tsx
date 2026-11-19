import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <ShieldAlert className="h-12 w-12 text-destructive" aria-hidden />
      <h1 className="text-2xl font-semibold">Không có quyền truy cập</h1>
      <p className="text-muted-foreground">
        Vai trò của bạn không được phép sử dụng chức năng này.
      </p>
      <Link to="/" className="text-primary underline-offset-4 hover:underline">
        Về trang chủ
      </Link>
    </div>
  );
}
