import type { CreateUserInput, LoginInput, UpdateUserInput, User } from '../types/user';
import { request, setAccessToken, clearTokens, mapApiUser } from './client';

export const authApi = {
  async login(input: LoginInput): Promise<{ user: User }> {
    const data = await request<any>('/api/auth/login', {
      method: 'POST',
      body: { login: input.login, password: input.password },
      auth: false,
    });
    setAccessToken(data.access_token);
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
    try {
      await request('/api/auth/logout', { method: 'POST', body: {} });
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

  async createOwnMaxLinkToken(): Promise<{ code: string; deepLinkPayload: string; expiresAt: string }> {
    const data = await request<any>('/api/managers/me/max-link-token', { method: 'POST' });
    return {
      code: data.code,
      deepLinkPayload: data.deep_link_payload,
      expiresAt: data.expires_at,
    };
  },

  async unlinkOwnMax(): Promise<User> {
    const data = await request<any>('/api/managers/me/max-link', { method: 'DELETE' });
    const user = mapApiUser(data);
    localStorage.setItem('user', JSON.stringify(user));
    return user;
  },

  async createManagerMaxLinkToken(id: number): Promise<{ code: string; deepLinkPayload: string; expiresAt: string }> {
    const data = await request<any>(`/api/managers/${id}/max-link-token`, { method: 'POST' });
    return {
      code: data.code,
      deepLinkPayload: data.deep_link_payload,
      expiresAt: data.expires_at,
    };
  },

  async unlinkManagerMax(id: number): Promise<User> {
    const data = await request<any>(`/api/managers/${id}/max-link`, { method: 'DELETE' });
    return mapApiUser(data);
  },
};