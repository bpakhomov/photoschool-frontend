import type { AuthResponse, CreateUserInput, LoginInput, Role, UpdateUserInput, User } from '../../types/user';
import { createMockJwt, mockSign, verifyMockJwt } from './jwt';

const USERS_KEY = 'photoschool_users_v1';

interface StoredUser extends User {
  passwordHash: string;
}

function hashPassword(password: string): string {
  return mockSign(`ps:${password}:v1`);
}

function loadUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as StoredUser[]; }
  catch { return []; }
}
function saveUsers(list: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

function publicUser(u: StoredUser): User {
  return { id: u.id, login: u.login, name: u.name, role: u.role, createdAt: u.createdAt, active: u.active };
}

function ensureSeed() {
  if (loadUsers().length > 0) return;
  const now = new Date().toISOString();
  const seed: StoredUser[] = [
    { id: 'u-admin', login: 'admin', name: 'Администратор', role: 'admin', createdAt: now, active: true, passwordHash: hashPassword('admin123') },
    { id: 'u-anna', login: 'anna', name: 'Анна', role: 'manager', createdAt: now, active: true, passwordHash: hashPassword('anna123') },
    { id: 'u-maria', login: 'maria', name: 'Мария', role: 'manager', createdAt: now, active: true, passwordHash: hashPassword('maria123') },
  ];
  saveUsers(seed);
}
ensureSeed();

export const authMock = {
  async login(input: LoginInput): Promise<AuthResponse> {
    ensureSeed();
    const login = input.login.trim().toLowerCase();
    const found = loadUsers().find(u => u.login.toLowerCase() === login);
    if (!found || found.passwordHash !== hashPassword(input.password)) throw new Error('Неверный логин или пароль');
    if (found.active === false) throw new Error('Учётная запись отключена');
    const token = createMockJwt({ sub: found.id, login: found.login, name: found.name, role: found.role });
    localStorage.setItem('token', token);
    return { token, user: publicUser(found) };
  },
  async me(): Promise<User> {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Не авторизован');
    const payload = verifyMockJwt(token);
    if (!payload) throw new Error('Сессия истекла');
    const found = loadUsers().find(u => u.id === payload.sub);
    if (!found || found.active === false) throw new Error('Пользователь не найден');
    return publicUser(found);
  },
  logout() {
    localStorage.removeItem('token');
  },
  async listUsers(): Promise<User[]> {
    ensureSeed();
    return loadUsers().map(publicUser);
  },
  async createUser(input: CreateUserInput): Promise<User> {
    const login = input.login.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,}$/.test(login)) throw new Error('Логин: латиница, цифры, точка, дефис; минимум 3 символа');
    if (input.password.length < 6) throw new Error('Пароль: минимум 6 символов');
    if (!input.name.trim()) throw new Error('Укажите имя');
    const list = loadUsers();
    if (list.some(u => u.login.toLowerCase() === login)) throw new Error('Такой логин уже занят');
    const user: StoredUser = {
      id: crypto.randomUUID(),
      login,
      name: input.name.trim(),
      role: input.role,
      createdAt: new Date().toISOString(),
      active: true,
      passwordHash: hashPassword(input.password),
    };
    list.push(user);
    saveUsers(list);
    return publicUser(user);
  },
  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    const list = loadUsers();
    const idx = list.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('Пользователь не найден');
    const next: StoredUser = { ...list[idx] };
    if (input.name !== undefined) next.name = input.name.trim();
    if (input.login !== undefined) {
      const login = input.login.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,}$/.test(login)) throw new Error('Некорректный логин');
      if (list.some((u, i) => i !== idx && u.login.toLowerCase() === login)) throw new Error('Логин уже занят');
      next.login = login;
    }
    if (input.password !== undefined && input.password !== '') {
      if (input.password.length < 6) throw new Error('Пароль: минимум 6 символов');
      next.passwordHash = hashPassword(input.password);
    }
    if (input.role !== undefined) next.role = input.role as Role;
    list[idx] = next;
    saveUsers(list);
    return publicUser(next);
  },
  async deleteUser(id: string): Promise<void> {
    const list = loadUsers();
    const target = list.find(u => u.id === id);
    if (!target) return;
    if (target.role === 'admin' && list.filter(u => u.role === 'admin').length <= 1) {
      throw new Error('Нельзя удалить единственного администратора');
    }
    saveUsers(list.filter(u => u.id !== id));
  },
};