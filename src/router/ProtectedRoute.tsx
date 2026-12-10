import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useAuth, usePermissions } from '@/features/auth';
import type { Role } from '@/features/auth';
import { decidirAcesso } from './acessoDaRota';

interface ProtectedRouteProps {
  roles?: Role[]; // Se definido, só estas roles podem aceder
  /**
   * Se definido, só quem tem a permissão (`acção:recurso`; de várias, basta uma) entra. Sem
   * `roles`, a página é só pela permissão — ver `permissaoDaPagina.ts`.
   */
  requiredPermission?: string | readonly string[];
  /**
   * Permissão que **dá acesso por si só**, mesmo sem um dos `roles` — o contrário de
   * `requiredPermission`, que é exigida *além* do cargo.
   *
   * Existe para os perfis próprios das empresas (Permissões, Parte 2): o servidor passou a
   * aceitar um «Utilizador» com um perfil que inclui, por exemplo, o Financeiro, e sem isto
   * a página continuava a recusá-lo pelo cargo. As rotas da plataforma não a usam.
   *
   * De várias, basta uma (as Configurações da Empresa abrem com qualquer uma das dos seus
   * separadores — `ACESSO_AS_CONFIGURACOES`).
   */
  permissaoAlternativa?: string | readonly string[];
}

/** `read:stock` → `hasPermission('read', 'stock')`. */
function satisfaz(
  permissao: string,
  hasPermission: (accao: string, recurso: string) => boolean,
): boolean {
  const [accao, recurso] = permissao.split(':');
  return !!accao && !!recurso && hasPermission(accao, recurso);
}

export function ProtectedRoute({
  roles,
  requiredPermission,
  permissaoAlternativa,
}: ProtectedRouteProps) {
  const { t } = useTranslation('shell');
  const { isAuthenticated, isLoading, hasRole, user } = useAuth();
  const { hasPermission } = usePermissions();

  const isAuthInitialized = !isLoading;

  // Enquanto o estado carrega do localStorage ou da API, mostra loading silencioso
  if (!isAuthInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">{t('rota.a_carregar')}</p>
        </div>
      </div>
    );
  }

  // Não autenticado â†’ redireciona para login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Senha provisória por mudar: nada do sistema se abre até ela ser mudada (a API também recusa).
  if (user?.mudarSenha) {
    return <Navigate to="/primeiro-acesso" replace />;
  }

  // A regra vive em `acessoDaRota.ts` — os testes correm em `node`, sem DOM, e seria a
  // decisão de quem vê cada página a ficar sem teste.
  const acesso = decidirAcesso(
    { roles, requiredPermission, permissaoAlternativa },
    (exigidos) => hasRole(exigidos as Role[]),
    (permissao) => satisfaz(permissao, hasPermission),
  );

  if (acesso !== 'permitido') {
    // Uma página só pela permissão (sem `roles`) recusada é «sem permissão para a página»,
    // não para uma acção.
    const motivo =
      acesso === 'sem_permissao' && roles
        ? { texto: t('rota.sem_permissao_accao'), id: 'sem-permissao-action' }
        : { texto: t('rota.sem_permissao_pagina'), id: 'sem-permissao-role' };
    toast.error(motivo.texto, { id: motivo.id, duration: 4000 });
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

