import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useBreakpoint, useUIStore } from '@/shared/hooks';
import { ligarPwa } from '@/shared/pwa/ligarPwa';
import { PWA_DO_SISTEMA } from '@/shared/pwa/pwaDoSistema';
import { AvisoDeVersao } from '@/shared/ui';
import { cn } from '@/shared/utils';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CopilotWidget } from '@/features/ai-copilot';
import { useCopilotStore } from '@/features/ai-copilot/store/copilotStore';
import { classeMargemDaMayra } from '@/features/ai-copilot/utils/margem-layout';
import { podeUsarMayra } from '@/features/ai-copilot/utils/acesso';
import { useAuth, useAuthStore } from '@/features/auth';
import { AssinaturaBloqueada, AvisoAssinatura, useMinhaAssinatura } from '@/features/assinatura';
import { PesquisaGlobal } from '@/features/pesquisa';
import { BarraDeSuporte, useSincronizarSuporte } from '@/features/suporte';
import { vendaSobreviveARecarga } from '@/features/vendas/store/posStore';

export function AppLayout() {
  const { isSidebarCollapsed, isMobileMenuOpen, closeMobileMenu } = useUIStore();
  const cabecalhoOculto = useUIStore((s) => s.cabecalhoOculto);
  // No computador o menu lateral está sempre à vista e faz as vezes da barra do topo.
  const comBarraNoTopo = !useBreakpoint('lg') && !cabecalhoOculto;
  const location = useLocation();

  // A Mayra é uma coluna encostada à direita, não uma janela a flutuar por cima. O
  // conteúdo encolhe para lhe dar espaço, como já fazia com o menu lateral — antes,
  // numa tabela larga, ela tapava as últimas colunas e os botões de acção.
  //
  // Só a partir de `md`: abaixo disso a Mayra ocupa o ecrã inteiro, e reservar-lhe
  // margem deixaria o conteúdo sem largura nenhuma.
  const margemDaMayra = classeMargemDaMayra(useCopilotStore());

  // A gestão e o PDV instalam-se como aplicação; o site público e a loja, não.
  useEffect(() => ligarPwa(PWA_DO_SISTEMA), []);

  // Fecha o drawer mobile em cada mudança de página (UX: evita menu aberto após navegar). Com o
  // `search`, porque as sub-secções de uma página só mudam o `?tab=`.
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, location.search, closeMobileMenu]);

  const isPOS = location.pathname === '/vendas';

  // A assinatura da empresa (plano §4.15, S2b). O Super Admin não tem empresa: nem pergunta.
  const { user, hasRole } = useAuth();
  // Em modo suporte (Super Admin dentro de uma empresa) o servidor trata a sessão como a do ADMIN.
  useSincronizarSuporte();
  const emSuporte = useAuthStore((s) => !!s.suporte);
  const { data: assinatura } = useMinhaAssinatura(!!user && user.role !== 'SUPER_ADMIN');

  // Fecha a Mayra a quem não a pode usar: aberta por um gestor, ficava aberta para o operador de
  // caixa que entrasse a seguir no mesmo separador do browser.
  const comMayra = podeUsarMayra(hasRole);
  const mayraAberta = useCopilotStore((s) => s.isOpen);
  const definirMayraAberta = useCopilotStore((s) => s.setOpen);
  useEffect(() => {
    if (!comMayra && mayraAberta) definirMayraAberta(false);
  }, [comMayra, mayraAberta, definirMayraAberta]);

  // Bloqueada: o ecrã de bloqueio em vez da aplicação — todo o resto responderia 403, e
  // menus que só dão erro dizem menos do que uma frase clara. Menos em modo suporte: o servidor
  // não bloqueia o Super Admin lá dentro, e entrar numa empresa bloqueada é muitas vezes
  // exactamente o que é preciso.
  if (!emSuporte && assinatura?.aplicavel && assinatura.aviso === 'BLOQUEADA') {
    return <AssinaturaBloqueada />;
  }

  return (
    <div
      className={
        isPOS
          ? 'h-screen h-[100dvh] bg-slate-50 overflow-hidden'
          : 'min-h-screen bg-slate-50'
      }
    >

      {/* ── DESKTOP (lg+): Sidebar fixo, sempre visível ────────────────────── */}
      <div className="hidden lg:block">
        <Sidebar isCollapsed={isSidebarCollapsed} />
      </div>

      {/* ── MOBILE (< lg): Overlay + Drawer ────────────────────────────────── */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop com blur: fecha o menu ao clicar fora */}
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          {/* Drawer: Sidebar desliza da esquerda */}
          <div className="fixed inset-y-0 left-0 z-50 lg:hidden animate-in slide-in-from-left duration-200">
            <Sidebar isCollapsed={false} isMobileDrawer />
          </div>
        </>
      )}

      {/* ── Área de conteúdo ─────────────────────────────────────────────── */}
      <div
        className={[
          isPOS
            ? 'flex flex-col h-screen h-[100dvh] transition-all duration-300'
            : 'flex flex-col min-h-screen transition-all duration-300',
          // Em desktop, empurra o conteúdo para além do sidebar
          isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64',
          // ... e encolhe-o à direita quando a Mayra está aberta.
          margemDaMayra,
        ].join(' ')}
      >
        {comBarraNoTopo && <Header />}

        {/* O POS ocupa ecrã completo sem padding extra — todas as outras páginas têm o padding padrão.

            A largura máxima das restantes decide-se aqui, e não em cada página. Estava
            repetida em dez ficheiros e em dois valores diferentes — `max-w-7xl` numas,
            `max-w-[1400px]` noutras — pelo que o conteúdo mudava de largura ao navegar
            entre secções. Nada que dê erro, mas que se lê como desalinhamento.

            O `pt-16` é o tamanho da barra do topo, que é `fixed`: só quando ela existe. */}
        <main
          className={cn(
            'flex-1 overflow-y-auto',
            isPOS && 'overflow-hidden flex flex-col',
            comBarraNoTopo && 'pt-16',
            // No balcão do PDV o carrinho é `fixed` e ocupa a direita a toda a altura (420px): sem
            // isto tapava os botões das faixas de aviso (suporte, assinatura, versão nova).
            cabecalhoOculto && 'lg:[&>[role=status]]:mr-[420px]',
          )}
        >
          <BarraDeSuporte />
          <AvisoAssinatura assinatura={assinatura} />
          <AvisoDeVersao podeRecarregar={vendaSobreviveARecarga} />
          {isPOS ? (
            <Outlet />
          ) : (
            <div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
              <Outlet />
            </div>
          )}
        </main>
      </div>

      <PesquisaGlobal />

      {/* ── Widget AI Global ────────────────────────────────────────────── */}
      {comMayra && <CopilotWidget />}
    </div>
  );
}
