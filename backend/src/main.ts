import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { setupApp } from './setup-app';

async function bootstrap() {
  try {
    process.loadEnvFile(); // đọc backend/.env (có sẵn trong Node ≥ 20.12)
  } catch {
    console.warn('Không tìm thấy .env — dùng giá trị mặc định');
  }
  const app = await NestFactory.create(AppModule);
  setupApp(app);
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' });

  const config = new DocumentBuilder()
    .setTitle('SMS API')
    .setDescription('Hệ thống Quản lý Sinh viên')
    .setVersion('0.1')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`API: http://localhost:${port}/api/v1 — Swagger: http://localhost:${port}/api/docs`);
}
bootstrap();
