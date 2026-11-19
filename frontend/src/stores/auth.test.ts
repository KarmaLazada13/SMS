import { demoUser } from '@/test/utils';
import { TOKEN_KEY, useAuthStore } from './auth';

describe('auth store', () => {
  it('US13 — đăng nhập thành công: lưu token vào localStorage và state', () => {
    useAuthStore.getState().setSession('abc', demoUser('ADMIN'));
    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc');
    expect(useAuthStore.getState()).toMatchObject({ token: 'abc', user: { role: 'ADMIN' } });
  });

  it('US15 — đăng xuất: xóa token khỏi localStorage và state', () => {
    useAuthStore.getState().setSession('abc', demoUser('STUDENT'));
    useAuthStore.getState().logout();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(useAuthStore.getState()).toMatchObject({ token: null, user: null });
  });
});
