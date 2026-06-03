import { Permission, Role } from './rbac.config';

export interface User {
  id: number;
  username: string;
  fullName: string;
  roles: Role[];
  permissions: Permission[];
}

export interface AuthSession {
  user: User;
  token: string;
  issuedAt: string;
  expiresAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}
