import { create } from 'zustand';
import type { User } from '../types/user';
import { authApi } from '../api/auth';
import { clearTokens, refreshAccessToken } from '../api/client';

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  login: (login: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
}

export const useAuth = create<AuthState>((set) => ({
  user: loadStoredUser(),
  loading: false,
  initialized: false,

  login: async (login, password) => {
    set({ loading: true });
    try {
      const res = await authApi.login({ login, password });
      localStorage.setItem('user', JSON.stringify(res.user));
      set({ user: res.user });
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    await authApi.logout();
    clearTokens();
    localStorage.removeItem('user');
    set({ user: null });
  },

  refresh: async () => {
    const token = await refreshAccessToken();
    if (!token) {
      clearTokens();
      localStorage.removeItem('user');
      set({ user: null, initialized: true });
      return;
    }
    try {
      const user = await authApi.me();
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, initialized: true });
    } catch {
      clearTokens();
      localStorage.removeItem('user');
      set({ user: null, initialized: true });
    }
  },
}));
