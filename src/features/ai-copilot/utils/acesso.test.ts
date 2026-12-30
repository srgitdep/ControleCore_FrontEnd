import { describe, expect, it } from 'vitest';
import type { Role } from '@/features/auth/types';
import { podeUsarMayra } from './acesso';

const cargo = (meu: Role) => (roles: Role[]) => roles.includes(meu);

describe('podeUsarMayra', () => {
  it.each<Role>(['SUPER_ADMIN', 'ADMIN', 'MANAGER'])('%s usa a Mayra', (papel) => {
    expect(podeUsarMayra(cargo(papel))).toBe(true);
  });

  it.each<Role>(['CASHIER', 'STOCK_KEEPER', 'USER'])('🔴 %s não a vê', (papel) => {
    expect(podeUsarMayra(cargo(papel))).toBe(false);
  });
});
