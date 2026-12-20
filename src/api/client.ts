import type { User } from '../types/user';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
export const USE_MOCK = false;

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function clearTokens(): void {
  accessToken = null;
  localStorage.removeItem('photoschool_tokens_v2');
  localStorage.removeItem('token');
}

export function mapApiUser(raw: any): User {
  return {
    id: raw.id,
    login: raw.login || '',
    name: raw.full_name || raw.login || 'Пользователь',
    role: raw.role || 'manager',
    isActive: raw.is_active !== false,
    maxLinked: Boolean(raw.max_linked),
    createdAt: raw.created_at,
  };
}

let refreshPromise: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) refreshPromise = doRefresh().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

async function doRefresh(): Promise<string | null> {
  try {
    const r = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (!r.ok) throw new Error('refresh failed');
    const data = await r.json();
    if (!data.access_token) throw new Error('missing access token');
    setAccessToken(data.access_token);
    if (data.user) {
      const user = mapApiUser(data.user);
      localStorage.setItem('user', JSON.stringify(user));
      window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: user }));
    }
    return data.access_token as string;
  } catch {
    clearTokens();
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
}

async function rawFetch(path: string, options: RequestOptions, token: string | null): Promise<Response> {
  const { method = 'GET', body, headers = {} } = options;
  return fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true } = options;
  let token = auth ? accessToken : null;
  if (auth && !token) {
    token = await refreshAccessToken();
  }
  let res = await rawFetch(path, options, token);

  if (res.status === 401 && auth) {
    const newAccess = await refreshAccessToken();
    if (newAccess) res = await rawFetch(path, options, newAccess);
  }

  if (res.status === 401 && auth) {
    clearTokens();
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
    throw new Error('Требуется авторизация');
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    let code: string | undefined;
    let details: unknown;
    try {
      const err = await res.json();
      if (err && typeof err === 'object' && 'error' in err && err.error && typeof err.error === 'object') {
        const inner = err.error as { code?: string; message?: string; details?: unknown };
        code = inner.code;
        details = inner.details;
        message = inner.message || message;
      } else {
        message = err.detail || err.message || err.error || JSON.stringify(err);
      }
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = text;
    }
    throw new ApiError(message, res.status, code, details);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  try { return JSON.parse(text) as T; } catch { return text as unknown as T; }
}
