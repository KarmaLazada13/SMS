export type Role = 'ADMIN' | 'LECTURER' | 'STUDENT';

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Quản trị viên',
  LECTURER: 'Giảng viên',
  STUDENT: 'Sinh viên',
};

export interface User {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  fullName: string;
  code: string | null;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
}
