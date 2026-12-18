import type { AuthResponse, CreateUserInput, LoginInput, UpdateUserInput, User } from '../types/user';
import { request, USE_MOCK } from './client';
import { authMock } from './mock/authMock';

export const authApi = {
  async login(input: LoginInput): Promise<AuthResponse> {
    if (USE_MOCK) return authMock.login(input);
    const res = await request<AuthResponse>('/api/auth/login', { method: 'POST', body: input });
    localStorage.setItem('token', res.token);
    return res;
  },
  async me(): Promise<User> {
    if (USE_MOCK) return authMock.me();
    return request<User>('/api/auth/me');
  },
  async logout(): Promise<void> {
    if (USE_MOCK) { authMock.logout(); return; }
    try { await request<void>('/api/auth/logout', { method: 'POST' }); }
    finally { localStorage.removeItem('token'); }
  },
  async listUsers(): Promise<User[]> {
    if (USE_MOCK) return authMock.listUsers();
    return request<User[]>('/api/users');
  },
  async createUser(input: CreateUserInput): Promise<User> {
    if (USE_MOCK) return authMock.createUser(input);
    return request<User>('/api/users', { method: 'POST', body: input });
  },
  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    if (USE_MOCK) return authMock.updateUser(id, input);
    return request<User>(`/api/users/${id}`, { method: 'PUT', body: input });
  },
  async deleteUser(id: string): Promise<void> {
    if (USE_MOCK) return authMock.deleteUser(id);
    return request<void>(`/api/users/${id}`, { method: 'DELETE' });
  },
};