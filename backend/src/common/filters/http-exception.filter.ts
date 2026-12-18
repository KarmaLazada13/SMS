import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

/** Thông báo khi vi phạm ràng buộc unique (Prisma P2002), theo bảng/trường bị trùng. */
function uniqueConflict(e: Prisma.PrismaClientKnownRequestError): {
  error: string;
  message: string;
} {
  const meta = (e.meta ?? {}) as { target?: unknown; modelName?: string };
  const fields = [meta.target].flat().join(',');
  const model = meta.modelName ?? '';
  if (model === 'Enrollment' || /student_?id/i.test(fields)) {
    return { error: 'ALREADY_ENROLLED', message: 'Sinh viên đã được ghi danh vào học phần này' };
  }
  if (model === 'Student' || /student_?code/i.test(fields)) {
    return { error: 'STUDENT_CODE_EXISTS', message: 'Mã sinh viên đã tồn tại' };
  }
  if (model === 'Course') {
    return { error: 'COURSE_CODE_EXISTS', message: 'Mã học phần đã tồn tại' };
  }
  if (model === 'CourseSection') {
    return { error: 'CONFLICT', message: 'Mã lớp học phần đã tồn tại' };
  }
  return { error: 'CONFLICT', message: 'Dữ liệu đã tồn tại' };
}

const STATUS_CODES: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
};

/** Chuẩn hóa mọi lỗi về dạng { statusCode, error, message }. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof Prisma.PrismaClientKnownRequestError && exception.code === 'P2002') {
      return res
        .status(HttpStatus.CONFLICT)
        .json({ statusCode: 409, ...uniqueConflict(exception) });
    }

    if (!(exception instanceof HttpException)) {
      this.logger.error(exception);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: 500,
        error: 'INTERNAL_ERROR',
        message: 'Lỗi hệ thống, vui lòng thử lại sau',
      });
    }

    const statusCode = exception.getStatus();
    const body = exception.getResponse();
    let error = STATUS_CODES[statusCode] ?? 'ERROR';
    let message: string = exception.message;

    if (typeof body === 'object' && body !== null) {
      const b = body as { error?: string; message?: string | string[] };
      // Chỉ nhận mã lỗi tự định nghĩa dạng HOA_GACH_DUOI (VD: SECTION_FULL).
      if (b.error && /^[A-Z_]+$/.test(b.error)) error = b.error;
      if (Array.isArray(b.message)) message = b.message.join('; ');
      else if (b.message) message = b.message;
    }

    res.status(statusCode).json({ statusCode, error, message });
  }
}
