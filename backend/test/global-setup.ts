import { execSync } from 'child_process';
import { rmSync } from 'fs';
import { join } from 'path';

/** Tạo mới prisma/test.db: xóa file cũ → áp dụng migration → seed dữ liệu demo. */
export default function globalSetup(): void {
  const root = join(__dirname, '..');
  for (const f of ['test.db', 'test.db-journal']) {
    rmSync(join(root, 'prisma', f), { force: true });
  }
  const env = { ...process.env, DATABASE_URL: 'file:./test.db' };
  execSync('npx prisma migrate deploy', { cwd: root, env, stdio: 'ignore' });
  execSync('npx prisma db seed', { cwd: root, env, stdio: 'ignore' });
}
