import { create } from 'zustand';
import type { User } from '@/types/api';

export const TOKEN_KEY = 'sms_token';

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  user: User | null;
  /** US13 — lưu phiên sau khi đăng nhập. */
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  /** US15 — xóa phiên (token + thông tin user). */
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readToken(),
  user: null,
  setSession: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ token: null, user: null });
  },
}));
