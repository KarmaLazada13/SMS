import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { useAuthStore } from '@/stores/auth';

afterEach(() => {
  cleanup();
  localStorage.clear();
  useAuthStore.setState({ token: null, user: null });
  vi.restoreAllMocks();
});
