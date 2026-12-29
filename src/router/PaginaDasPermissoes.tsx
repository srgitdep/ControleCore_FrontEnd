import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { PermissionsPage } from '@/pages/settings/PermissionsPage';

/**
 * `/permissoes`. Numa empresa, as Permissões são um separador das Configurações da Empresa
 * (10/12/2026), e o endereço antigo — favoritos, ou o `destinoInicial` de quem só tem
 * `manage:users` — abre esse separador. O Super Admin da plataforma não tem Configurações da
 * Empresa: continua a editar aqui os perfis de sistema.
 */
export function PaginaDasPermissoes() {
  const { hasRole } = useAuth();
  if (hasRole(['SUPER_ADMIN'])) return <PermissionsPage />;
  return <Navigate to="/configuracoes-empresa?tab=permissoes" replace />;
}
