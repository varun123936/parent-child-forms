import { User } from '../auth/auth.models';
import { PERMISSIONS, ROLES } from '../auth/rbac.config';

export const DEFAULT_PASSWORD = 'Password123!';

export const MOCK_USERS: User[] = [
  {
    id: 1,
    username: 'admin',
    fullName: 'Avery Admin',
    roles: [ROLES.ADMIN],
    permissions: []
  },
  {
    id: 2,
    username: 'manager',
    fullName: 'Mira Manager',
    roles: [ROLES.MANAGER],
    permissions: []
  },
  {
    id: 3,
    username: 'user',
    fullName: 'Uma User',
    roles: [ROLES.USER],
    permissions: [PERMISSIONS.VIEW_REPORTS]
  }
];
