import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/stores/auth';
import type { ApiError } from '@/types/api';

export const api = axios.create({ baseURL: '/api/v1' });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token hết hạn / không hợp lệ → đăng xuất; RequireAuth sẽ chuyển về /login.
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLogin) useAuthStore.getState().logout();
    return Promise.reject(err);
  },
);

/** Lấy thông báo lỗi tiếng Việt từ response chuẩn { statusCode, error, message }. */
export function getErrorMessage(err: unknown, fallback = 'Đã có lỗi xảy ra'): string {
  if (axios.isAxiosError<ApiError>(err)) {
    if (err.response?.data?.message) return err.response.data.message;
    if (!err.response) return 'Không kết nối được máy chủ';
  }
  return fallback;
}
