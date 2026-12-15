import type { ApiErrorResponse } from '@soulsync/shared';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:4000';

export const CLIENT_TOKEN_KEY = 'soulsync_client_token';
export const ADMIN_TOKEN_KEY = 'soulsync_admin_token';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly path?: string;

  constructor(statusCode: number, errorCode: string, message: string, path?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.path = path;
  }
}

export function getStoredToken(scope: 'client' | 'admin'): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(scope === 'admin' ? ADMIN_TOKEN_KEY : CLIENT_TOKEN_KEY);
}

export function setStoredToken(scope: 'client' | 'admin', token: string | null): void {
  if (typeof window === 'undefined') return;
  const key = scope === 'admin' ? ADMIN_TOKEN_KEY : CLIENT_TOKEN_KEY;
  if (token) {
    window.localStorage.setItem(key, token);
  } else {
    window.localStorage.removeItem(key);
  }
}

async function baseFetch<T>(
  scope: 'client' | 'admin',
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = getStoredToken(scope);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (process.env.NODE_ENV !== 'production' && !headers['x-user-id']) {
    headers['x-user-id'] = scope === 'admin' ? 'user-admin' : 'user-me';
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    let parsed: Partial<ApiErrorResponse> | null = null;
    try {
      parsed = (await res.json()) as Partial<ApiErrorResponse>;
    } catch {
      parsed = null;
    }
    throw new ApiClientError(
      parsed?.statusCode ?? res.status,
      parsed?.errorCode ?? `HTTP_${res.status}`,
      parsed?.message || `Yêu cầu thất bại (HTTP ${res.status})`,
      parsed?.path,
    );
  }

  return (await res.json()) as T;
}

export function clientFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return baseFetch<T>('client', path, init);
}

export function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return baseFetch<T>('admin', path, init);
}
