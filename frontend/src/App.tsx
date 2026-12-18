import { Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireRole } from '@/components/auth/RequireAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { CourseDetailPage } from '@/pages/admin/CourseDetailPage';
import { CoursesPage } from '@/pages/admin/CoursesPage';
import { StudentDetailPage } from '@/pages/admin/StudentDetailPage';
import { StudentNewPage } from '@/pages/admin/StudentNewPage';
import { StudentsPage } from '@/pages/admin/StudentsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { MePage } from '@/pages/MePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="me" element={<MePage />} />
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="admin/users" element={<UsersPage />} />
            <Route path="admin/students" element={<StudentsPage />} />
            <Route path="admin/students/new" element={<StudentNewPage />} />
            <Route path="admin/students/:id" element={<StudentDetailPage />} />
            <Route path="admin/courses" element={<CoursesPage />} />
            <Route path="admin/courses/:id" element={<CourseDetailPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
