import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { CoursesModule } from './courses/courses.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { MeController } from './me/me.controller';
import { PrismaModule } from './prisma/prisma.module';
import { StudentsModule } from './students/students.module';
import { UsersController } from './users/users.controller';

@Module({
  imports: [PrismaModule, AuthModule, StudentsModule, CoursesModule, EnrollmentsModule],
  controllers: [MeController, UsersController],
})
export class AppModule {}
