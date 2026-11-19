/// <reference types="vitest" />
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // Gọi API qua proxy → cùng origin, không lo CORS khi chạy local.
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Node ≥ 25 có localStorage dựng sẵn (thử nghiệm) che mất localStorage của jsdom → tắt đi.
    poolOptions: { forks: { execArgv: ['--no-experimental-webstorage'] } },
  },
});
