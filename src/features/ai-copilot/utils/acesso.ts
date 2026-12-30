import type { Role } from '@/features/auth/types';

/**
 * Os cargos que usam a Mayra: o administrador e o gestor de cada empresa, e o Super Admin.
 *
 * Só pelo cargo, ao contrário das páginas (`router/permissaoDaPagina.ts`): não há uma
 * permissão «Mayra» na matriz, e um perfil próprio não a dá a um operador de caixa.
 */
export const CARGOS_DA_MAYRA = ['SUPER_ADMIN', 'ADMIN', 'MANAGER'] as const satisfies readonly Role[];

export function podeUsarMayra(temCargo: (roles: Role[]) => boolean): boolean {
  return temCargo([...CARGOS_DA_MAYRA]);
}
