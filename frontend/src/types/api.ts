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

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export const GENDER_LABEL: Record<Gender, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

export interface ClassItem {
  id: string;
  code: string;
  cohort: string;
}

export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  /** YYYY-MM-DD */
  dob: string;
  gender: Gender;
  phone: string | null;
  address: string | null;
  status: string;
  email: string;
  class: { id: string; code: string };
}

export interface Section {
  id: string;
  sectionCode: string;
  semesterCode: string;
  capacity: number;
  enrolledCount: number;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  section: Section | null;
}

export interface Enrollment {
  id: string;
  sectionId: string;
  status: string;
  createdAt: string;
  student: { id: string; studentCode: string; fullName: string; classCode: string };
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
}
