import { Role } from '@prisma/client';

export function canAccess(role: Role, required: Role | Role[]) {
  const requiredRoles = Array.isArray(required) ? required : [required];
  if (role === Role.ADMIN) return true;
  return requiredRoles.includes(role);
}

export const RoleHierarchy: Record<Role, number> = {
  [Role.PENDING]: 0,
  [Role.OPERATOR]: 1,
  [Role.EDITOR]: 2,
  [Role.ADMIN]: 3
};

export function ensureRole(role: Role | undefined, minRole: Role) {
  if (!role) return false;
  return RoleHierarchy[role] >= RoleHierarchy[minRole];
}
