import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { useAuthStore } from '@/stores/auth';
import type { Role, User } from '@/types/api';

export const demoUser = (role: Role): User => ({
  id: `id-${role}`,
  email: `${role.toLowerCase()}@sms.edu.vn`,
  role,
  isActive: true,
  fullName: `Người dùng ${role}`,
  code: null,
});

/** Đặt sẵn phiên đăng nhập (bỏ qua bước gọi /me). */
export function loginAs(role: Role) {
  useAuthStore.getState().setSession('fake-token', demoUser(role));
}

/** Render toàn bộ ứng dụng tại một URL. */
export function renderApp(route: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={[route]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
