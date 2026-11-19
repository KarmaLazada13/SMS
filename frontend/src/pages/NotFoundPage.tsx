import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-muted-foreground">Không tìm thấy trang.</p>
      <Link to="/" className="text-primary underline-offset-4 hover:underline">
        Về trang chủ
      </Link>
    </div>
  );
}
