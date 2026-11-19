import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

/** Cấu hình dùng chung cho main.ts và test e2e. */
export function setupApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // bỏ trường không khai báo trong DTO
      forbidNonWhitelisted: true, // ...và báo lỗi nếu client gửi thừa
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
}
