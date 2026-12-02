import { BookOpen, GraduationCap, Home, UserCircle, Users, type LucideIcon } from 'lucide-react';
import type { Role } from '@/types/api';

export interface MenuItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

const ALL: Role[] = ['ADMIN', 'LECTURER', 'STUDENT'];

/** Danh sách menu — thêm dần theo từng sprint. */
export const MENU: MenuItem[] = [
  { to: '/', label: 'Trang chủ', icon: Home, roles: ALL },
  { to: '/me', label: 'Tài khoản của tôi', icon: UserCircle, roles: ALL },
  { to: '/admin/users', label: 'Quản lý tài khoản', icon: Users, roles: ['ADMIN'] },
  { to: '/admin/students', label: 'Sinh viên', icon: GraduationCap, roles: ['ADMIN'] },
  { to: '/admin/courses', label: 'Học phần', icon: BookOpen, roles: ['ADMIN'] },
];

/** US14 — chỉ hiện mục menu mà vai trò được phép dùng. */
export function getMenuForRole(role: Role): MenuItem[] {
  return MENU.filter((item) => item.roles.includes(role));
}
