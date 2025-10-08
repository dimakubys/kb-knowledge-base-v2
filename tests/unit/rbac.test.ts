import { ensureRole } from '@/lib/rbac';
import { Role } from '@prisma/client';

describe('RBAC guard', () => {
  it('allows admins everywhere', () => {
    expect(ensureRole(Role.ADMIN, Role.EDITOR)).toBe(true);
    expect(ensureRole(Role.ADMIN, Role.ADMIN)).toBe(true);
  });

  it('prevents lower roles from higher privileges', () => {
    expect(ensureRole(Role.OPERATOR, Role.EDITOR)).toBe(false);
    expect(ensureRole(Role.PENDING, Role.OPERATOR)).toBe(false);
  });

  it('allows exact role match', () => {
    expect(ensureRole(Role.EDITOR, Role.EDITOR)).toBe(true);
  });
});
