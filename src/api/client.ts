import type { User } from '../types/user';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
export const USE_MOCK = false;

const TOKENS_KEY = 'photoschool_tokens_v2';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
}

export function getTokens(): StoredTokens | null {
  try { return JSON.parse(localStorage.getItem(TOKENS_KEY) || 'null') as StoredTokens | null; }
  catch { return null; }
}

export function setTokens(t: StoredTokens): void {
  localStorage.setItem(TOKENS_KEY, JSON.stringify(t));
  localStorage.removeItem('token');
}

export function clearTokens(): void {
  localStorage.removeItem(TOKENS_KEY);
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
  const t = getTokens();
  if (!t?.refreshToken) return null;
  try {
    const r = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: t.refreshToken }),
    });
    if (!r.ok) throw new Error('refresh failed');
    const data = await r.json();
    setTokens({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      accessExpiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
    });
    if (data.user) {
      const user = mapApiUser(data.user);
      localStorage.setItem('user', JSON.stringify(user));
      window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: user }));
    }
    return data.access_token;
  } catch {
    clearTokens();
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
    return null;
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
  let res = await rawFetch(path, options, auth ? getTokens()?.accessToken ?? null : null);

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
    try {
      const err = await res.json();
      message = err.detail || err.message || err.error || JSON.stringify(err);
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = text;
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  try { return JSON.parse(text) as T; } catch { return text as unknown as T; }
}