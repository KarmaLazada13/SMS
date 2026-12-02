import { Module } from '@nestjs/common';
import { ClassesController } from './classes.controller';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

@Module({
  controllers: [StudentsController, ClassesController],
  providers: [StudentsService],
})
export class StudentsModule {}
