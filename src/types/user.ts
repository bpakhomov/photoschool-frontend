export type Role = 'admin' | 'manager';

export interface User {
  id: string;
  login: string;
  name: string;
  role: Role;
  createdAt: string;
  active?: boolean;
}

export interface LoginInput {
  login: string;
  password: string;
}

export interface CreateUserInput {
  login: string;
  name: string;
  password: string;
  role: Role;
}

export interface UpdateUserInput {
  login?: string;
  name?: string;
  password?: string;
  role?: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}