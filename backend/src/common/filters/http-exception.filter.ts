import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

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
