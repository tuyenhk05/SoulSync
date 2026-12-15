import { clientFetch } from '@/services/http';

/**
 * Wrapper tương thích ngược cho các trang đang dần chuyển sang `@/services/client/*` và `@/services/admin/*`.
 */
export function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return clientFetch<T>(path, init);
}
