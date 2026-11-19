import { Lecturer, Student, User } from '@prisma/client';
import { Role } from '../common/constants';

type UserWithProfile = User & { student?: Student | null; lecturer?: Lecturer | null };

export interface UserView {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  fullName: string;
  /** Mã SV hoặc mã GV (nếu có). */
  code: string | null;
}

/** Chuyển User (kèm hồ sơ) sang dạng trả về API — không bao giờ lộ passwordHash. */
export function toUserView(u: UserWithProfile): UserView {
  return {
    id: u.id,
    email: u.email,
    role: u.role as Role,
    isActive: u.isActive,
    fullName: u.student?.fullName ?? u.lecturer?.fullName ?? 'Quản trị viên',
    code: u.student?.studentCode ?? u.lecturer?.lecturerCode ?? null,
  };
}

export const profileInclude = { student: true, lecturer: true } as const;
