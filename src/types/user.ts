export type Role = 'manager' | 'master_manager' | 'user';

export interface User {
  id: number;
  login: string;
  name: string;
  role: Role;
  isActive: boolean;
  maxLinked?: boolean;
  createdAt?: string;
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
  name?: string;
  password?: string;
  role?: Role;
  isActive?: boolean;
}