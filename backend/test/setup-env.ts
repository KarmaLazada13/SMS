// Test e2e dùng CSDL riêng (prisma/test.db), không đụng dữ liệu dev.
process.env.DATABASE_URL = 'file:./test.db';
process.env.JWT_SECRET = 'e2e-secret';
process.env.JWT_EXPIRES_IN = '1d';
