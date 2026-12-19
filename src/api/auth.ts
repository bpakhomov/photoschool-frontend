import type { CreateUserInput, LoginInput, UpdateUserInput, User } from '../types/user';
import { request, getTokens, setTokens, clearTokens, mapApiUser } from './client';

export const authApi = {
  async login(input: LoginInput): Promise<{ user: User }> {
    const data = await request<any>('/api/auth/login', {
      method: 'POST',
      body: { login: input.login, password: input.password },
      auth: false,
    });
    setTokens({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      accessExpiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
    });
    const user = mapApiUser(data.user);
    localStorage.setItem('user', JSON.stringify(user));
    return { user };
  },

  async me(): Promise<User> {
    const data = await request<any>('/api/auth/me');
    const user = mapApiUser(data);
    localStorage.setItem('user', JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    const t = getTokens();
    try {
      await request('/api/auth/logout', { method: 'POST', body: { refresh_token: t?.refreshToken } });
    } catch {}
    clearTokens();
    localStorage.removeItem('user');
  },

  async listManagers(): Promise<User[]> {
    const data = await request<any[]>('/api/managers');
    return data.map(mapApiUser);
  },

  async createManager(input: CreateUserInput): Promise<User> {
    const data = await request<any>('/api/managers', {
      method: 'POST',
      body: { login: input.login, password: input.password, full_name: input.name, role: input.role },
    });
    return mapApiUser(data);
  },

  async updateManager(id: number, input: UpdateUserInput): Promise<User> {
    const body: any = {};
    if (input.name !== undefined) body.full_name = input.name;
    if (input.password) body.password = input.password;
    if (input.role !== undefined) body.role = input.role;
    if (input.isActive !== undefined) body.is_active = input.isActive;
    const data = await request<any>(`/api/managers/${id}`, { method: 'PUT', body });
    return mapApiUser(data);
  },

  async deleteManager(id: number): Promise<void> {
    await request(`/api/managers/${id}`, { method: 'DELETE' });
  },
};