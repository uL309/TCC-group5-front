// src/app/core/models/user-role.config.ts

import { UserRole } from './user-role.enum';

export interface RoleConfig {
  id: number;
  path: string;
  role: UserRole;
  icon?: string;
}

export const RoleConfigs: Readonly<Record<UserRole, RoleConfig>> = {
  [UserRole.ENGENHEIRO]: {
    id: 0,
    path: '/engineer',
    role: UserRole.ENGENHEIRO,
    icon: 'apps',
  },
  [UserRole.AUDITOR]: {
    id: 1,
    path: '/auditor',
    role: UserRole.AUDITOR,
    icon: 'fact_check',
  },
  [UserRole.SUPERVISOR]: {
    id: 2,
    path: '/supervisor',
    role: UserRole.SUPERVISOR,
    icon: 'supervisor_account',
  },
  [UserRole.ADMIN]: {
    id: 3,
    path: '/admin',
    role: UserRole.ADMIN,
  },
};
