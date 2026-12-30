import { useSearchParams } from 'react-router-dom';
import { useAuth, usePermissions } from '@/features/auth';
import type { Role } from '@/features/auth';
import {
  subseccaoAberta,
  subseccoesVisiveis,
  type IdDaSubseccao,
  type PaginaComSubseccoes,
} from './subseccoes';

/** O cargo e as permissões de quem está ligado, na forma que as regras de acesso pedem. */
export function useRegrasDeAcesso() {
  const { hasRole } = useAuth();
  const { hasPermission } = usePermissions();
  return {
    temCargo: (roles: readonly string[]) => hasRole(roles as Role[]),
    temPermissao: (p: string) => hasPermission(...(p.split(':') as [string, string])),
  };
}

/**
 * A sub-secção aberta de uma página, pelo `?tab=` do endereço. `undefined` só quando a pessoa
 * não vê nenhuma.
 */
export function useSubseccao<P extends PaginaComSubseccoes>(pagina: P): IdDaSubseccao<P> | undefined {
  const [parametros] = useSearchParams();
  const { temCargo, temPermissao } = useRegrasDeAcesso();
  const visiveis = subseccoesVisiveis(pagina, temCargo, temPermissao);
  return subseccaoAberta(visiveis, parametros.get('tab'))?.id as IdDaSubseccao<P> | undefined;
}
