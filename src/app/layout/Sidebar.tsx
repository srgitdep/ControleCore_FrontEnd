import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, LogOut, MoreVertical, Search, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/shared/utils';
import { useAuth } from '@/features/auth';
import { definirIdiomaApi } from '@/features/auth/api/auth.api';
import { adesoes } from '@/features/adesao';
import { useCopilotStore } from '@/features/ai-copilot';
import { podeUsarMayra } from '@/features/ai-copilot/utils/acesso';
import { useBreakpoint, useFecharAoSair, useUIStore } from '@/shared/hooks';
import { useInstalacao } from '@/shared/pwa/instalacao';
import { PWA_DO_SISTEMA } from '@/shared/pwa/pwaDoSistema';
import { AjudaDeInstalacao, SelectorIdioma } from '@/shared/ui';
import { Divisoria, MenuDeSeccoes } from './MenuDeSeccoes';
import { SinoDaGestao } from './SinoDaGestao';

interface SidebarProps {
  isCollapsed: boolean;
  /** Quando true, o Sidebar está a ser renderizado como drawer mobile (sem botão collapse) */
  isMobileDrawer?: boolean;
}

export function Sidebar({ isCollapsed, isMobileDrawer = false }: SidebarProps) {
  const { t } = useTranslation('shell');
  const { user, hasRole, logout } = useAuth();
  const { toggleSidebarCollapse, closeMobileMenu, definirPesquisaAberta, cabecalhoOculto } = useUIStore();
  const { toggleOpen: toggleCopilot } = useCopilotStore();
  const navigate = useNavigate();
  const instalacao = useInstalacao(PWA_DO_SISTEMA.manifest);
  // A gaveta do telemóvel mostra sempre o menu inteiro.
  const colapsado = isCollapsed && !isMobileDrawer;
  // No telemóvel o sino está na barra do topo. O PDV não o mostra em lado nenhum.
  const comSino = useBreakpoint('lg') && !isMobileDrawer && !cabecalhoOculto;

  const [perfilAberto, setPerfilAberto] = useState(false);
  const rodape = useRef<HTMLDivElement>(null);
  const fecharPerfil = useCallback(() => setPerfilAberto(false), []);
  useFecharAoSair(rodape, perfilAberto, fecharPerfil);

  /**
   * Os pedidos de adesão à espera, no selo da entrada de menu.
   *
   * Rota própria e não a listagem: quem mostra o selo quer o número, e trazer os pedidos
   * todos a cada carregamento de página para contar o comprimento da lista seria puxar os
   * dados de todos os requerentes para pintar um selo.
   *
   * `enabled` só para o SUPER_ADMIN: para qualquer outro role a rota responde 403, e uma
   * chamada que falha sempre acende o interceptor de erro em cada navegação.
   */
  const { data: adesoesPendentes } = useQuery({
    queryKey: ['adesoes-pendentes'],
    queryFn: adesoes.contarPendentes,
    enabled: user?.role === 'SUPER_ADMIN',
    // Um pedido novo não é urgente ao minuto, e um intervalo curto punha uma chamada por
    // minuto por cada separador aberto. Cinco minutos, e a mutação de decidir invalida
    // esta chave — o que faz o número acertar no instante em que alguém decide.
    staleTime: 5 * 60 * 1000,
  });

  const handleLogout = async () => {
    const toastId = toast.loading(t('menu.a_terminar'));
    try {
      await logout();
      toast.success(t('menu.sessao_encerrada'), { id: toastId });
      navigate('/login', { replace: true });
    } catch {
      toast.error(t('menu.erro_terminar'), { id: toastId });
    }
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-300',
        isMobileDrawer ? 'w-72 overflow-hidden rounded-r-3xl' : colapsado ? 'w-20' : 'w-64',
      )}
    >
      {/* Logo / Marca ────────────────────────────────────────────── */}
      <div className={cn('flex h-16 shrink-0 items-center', colapsado ? 'justify-center' : 'justify-between pl-5 pr-3')}>
        {!colapsado && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900">
              <span className="text-sm font-bold text-white">CB</span>
            </div>
            <h2 className="text-base font-bold leading-none text-slate-900">ControlBusiness</h2>
          </div>
        )}

        {/* Desktop: botão de colapso. Mobile drawer: botão de fechar */}
        <button
          type="button"
          onClick={isMobileDrawer ? closeMobileMenu : toggleSidebarCollapse}
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          aria-label={isMobileDrawer ? t('menu.fechar') : colapsado ? t('menu.expandir') : t('menu.colapsar')}
        >
          {isMobileDrawer ? <X size={20} /> : colapsado ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      <Divisoria className="shrink-0" />

      {/* A pesquisa global, fora da lista para estar sempre à vista. */}
      <div className="shrink-0 px-2.5 pt-3">
        <button
          type="button"
          onClick={() => {
            if (isMobileDrawer) closeMobileMenu();
            definirPesquisaAberta(true);
          }}
          className={cn(
            'group flex items-center rounded-full text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900',
            colapsado ? 'mx-auto h-11 w-11 justify-center' : 'min-h-10 w-full gap-3 px-3 py-2',
          )}
          aria-label={colapsado ? t('menu.pesquisar') : undefined}
          title={colapsado ? t('menu.pesquisar') : undefined}
        >
          <Search size={colapsado ? 20 : 18} className="shrink-0 text-slate-400 group-hover:text-slate-600" />
          {!colapsado && <span className="flex-1">{t('menu.pesquisar')}</span>}
          {!colapsado && !isMobileDrawer && <kbd className="font-sans text-xs font-normal text-slate-400">Ctrl K</kbd>}
        </button>
      </div>

      {/* Navegação. Recolhido, sem barra de deslocamento: comia a largura dos ícones e desalinhava-os. */}
      <nav className={cn('flex-1 overflow-y-auto px-2.5 pb-4 pt-4', colapsado ? 'hide-scrollbar' : 'custom-scrollbar')}>
        <MenuDeSeccoes
          colapsado={colapsado}
          selos={{ '/adesoes': adesoesPendentes }}
          aoNavegar={isMobileDrawer ? closeMobileMenu : undefined}
        />

        {podeUsarMayra(hasRole) && (
          <>
            <Divisoria className="my-4" />
            <button
              type="button"
              onClick={toggleCopilot}
              className={cn(
                'group flex items-center rounded-full border border-indigo-100 bg-indigo-50 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100',
                colapsado ? 'mx-auto h-11 w-11 justify-center' : 'min-h-10 w-full gap-3 px-3 py-2',
              )}
              aria-label={colapsado ? t('menu.assistente_mayra') : undefined}
              title={colapsado ? t('menu.assistente_mayra') : undefined}
            >
              <Sparkles size={colapsado ? 20 : 18} className="shrink-0" />
              {!colapsado && <span>{t('menu.assistente_mayra')}</span>}
            </button>
          </>
        )}
      </nav>

      {/* O convite para instalar. Dispensado, continua no menu do utilizador, em baixo. */}
      {!colapsado && (
        <AjudaDeInstalacao
          manifest={PWA_DO_SISTEMA.manifest}
          chaveDispensado="sistema.instalar.dispensado"
          textos={t('instalar', { returnObjects: true })}
          className="mx-4 mb-3 gap-2 rounded-xl p-3"
        />
      )}

      {/* Utilizador (Rodapé) ──────────────────────────────────────── */}
      {user && (
        <div ref={rodape} className="relative shrink-0 p-3">
          <Divisoria className="absolute inset-x-0 top-0" />

          {/* O menu do utilizador: a língua, instalar e sair. A língua está aqui, e não no
              cabeçalho, em todos os ecrãs: muda-se uma vez e não volta a ser precisa. */}
          {perfilAberto && (
            <div
              className={cn(
                'absolute z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg',
                colapsado ? 'bottom-3 left-full ml-2 w-60' : 'inset-x-3 bottom-full mb-2',
              )}
            >
              <SelectorIdioma
                aoMudar={definirIdiomaApi}
                className="flex w-full gap-2 rounded-none px-4 py-3 text-slate-700 hover:bg-slate-50 [&>select]:flex-1"
              />
              {instalacao.estado !== 'nao' && (
                <button
                  type="button"
                  onClick={() => {
                    fecharPerfil();
                    if (instalacao.estado === 'pronta') void instalacao.instalar();
                    else toast(t('instalar.ios'), { duration: 10000 });
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Download size={16} /> {t('instalar.titulo')}
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-rose-600 transition-colors hover:bg-rose-50"
              >
                <LogOut size={16} /> {t('menu.terminar_sessao')}
              </button>
            </div>
          )}

          <div className={cn('flex items-center gap-1', colapsado && 'flex-col-reverse')}>
            <button
              type="button"
              aria-expanded={perfilAberto}
              aria-label={colapsado ? t('menu.perfil') : undefined}
              title={colapsado ? t('menu.perfil') : undefined}
              onClick={() => setPerfilAberto((a) => !a)}
              className={cn(
                'flex min-w-0 items-center gap-3 rounded-full p-1.5 text-left transition-colors hover:bg-slate-50',
                !colapsado && 'flex-1',
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700">
                {user.name.charAt(0).toUpperCase()}
              </span>
              {!colapsado && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold leading-none text-slate-900">{user.name}</span>
                    <span className="mt-1 block truncate text-xs text-slate-500">{user.code}</span>
                  </span>
                  <MoreVertical size={16} className="mr-1 shrink-0 text-slate-400" />
                </>
              )}
            </button>
            {comSino && <SinoDaGestao alinhamento="lateral" />}
          </div>
        </div>
      )}
    </aside>
  );
}
