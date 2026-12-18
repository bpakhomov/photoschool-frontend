import { create } from 'zustand';
import type { User } from '../types/user';
import { authApi } from '../api/auth';

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  login: (login: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const storedUser = localStorage.getItem('user');

export const useAuth = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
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
    localStorage.removeItem('user');
    set({ user: null });
  },
  refresh: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.removeItem('user');
      set({ user: null, initialized: true });
      return;
    }
    try {
      const user = await authApi.me();
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, initialized: true });
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, initialized: true });
    }
  },
}));