import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Scale,
  BarChart2,
  Box,
  Store,
  Users,
  UserSquare,
  Settings,
  ChevronRight,
  ChevronLeft,
  Building2,
  LogOut,
  MoreVertical,
  History,
  X,
  Sparkles,
  ClipboardList,
  Inbox,
  Blocks,
  AlertTriangle,
  ArrowLeftRight,
  PackageCheck,
  Percent,
  Tag,
  Download,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils';
import { useQuery } from '@tanstack/react-query';
import { useAuth, usePermissions } from '@/features/auth';
import { adesoes } from '@/features/adesao';
import { useUIStore } from '@/shared/hooks';
import { useInstalacao } from '@/shared/pwa/instalacao';
import { PWA_DO_SISTEMA } from '@/shared/pwa/pwaDoSistema';
import { useCopilotStore } from '@/features/ai-copilot';
import { podeUsarMayra } from '@/features/ai-copilot/utils/acesso';
import type { Role } from '@/features/auth';
import { definirIdiomaApi } from '@/features/auth/api/auth.api';
import { AjudaDeInstalacao, SelectorIdioma } from '@/shared/ui';
import { caminhoActivo } from './caminhoActivo';
import { entradaVisivel } from './entradaVisivel';
import { ACESSO_AS_CONFIGURACOES, PERMISSAO_DA_PAGINA } from '@/router/permissaoDaPagina';

type ChaveItem =
  | 'dashboard' | 'empresas' | 'adesoes' | 'modulos' | 'utilizadores' | 'permissoes' | 'configuracoesEmpresa'
  | 'vendas' | 'crm' | 'financeiro' | 'stock' | 'armazens' | 'transferencias'
  | 'ecommerce' | 'promocao' | 'precificacao' | 'necessidades' | 'requisicoes' | 'compras' | 'conferencia'
  | 'lojas' | 'rh' | 'historico';

interface NavItem {
  /** Chave do rótulo no catálogo (`menu.item.<chave>`): o texto vem da língua activa. */
  chave: ChaveItem;
  icon: React.ElementType;
  path: string;
  roles?: Role[];
  /**
   * `acção:recurso` que também dá acesso a esta entrada, para lá do cargo.
   *
   * Sem isto, um perfil próprio da empresa (Permissões, Parte 2) dava permissões que o
   * servidor aceitava mas que o menu não mostrava: um «Utilizador» com um perfil que inclui
   * o Financeiro tinha a permissão e nenhuma forma de lá chegar. As entradas da plataforma
   * não levam permissão — essas são só por cargo.
   *
   * Pode ser mais do que uma: basta **uma** delas. O Ponto de Venda exigia `read:vendas`,
   * mas na matriz «Caixas / POS» e «Vendas» são duas linhas distintas — a empresa que só
   * marcava Caixas ao seu Caixa ficava sem a entrada do POS no menu, apesar de o servidor
   * o deixar vender.
   *
   * Nas entradas `soPelaPermissao` vem de `PERMISSAO_DA_PAGINA`, a mesma que a rota exige.
   */
  permissao?: string | readonly string[];
  /**
   * O cargo não chega: só a `permissao` mostra a entrada (ver `entradaVisivel.ts`), e os
   * `roles` deixam de contar. Para as páginas em que o servidor não aceita ninguém pelo cargo,
   * só pela permissão do perfil (ADMIN e SUPER_ADMIN passam sempre) — todas as que têm
   * permissão, desde 08/12/2026, menos as Configurações da Empresa. A rota de cada uma exige
   * a mesma permissão (`router/permissaoDaPagina.ts`).
   */
  soPelaPermissao?: boolean;
  badge?: string;
}

/**
 * O que é da plataforma e não de uma empresa: o que um Super Admin fora do modo suporte vê.
 * `/e-commerce` fica porque o separador dos estafetas da plataforma vive lá; `/historico`
 * porque a auditoria global é dele.
 */
const ROTAS_DA_PLATAFORMA = new Set([
  '/dashboard',
  '/empresas',
  '/adesoes',
  '/modulos',
  '/utilizadores',
  '/permissoes',
  '/historico',
  '/e-commerce',
]);

interface NavGroup {
  chave: 'gestao' | 'operacao' | 'empresa';
  items: NavItem[];
}

/**
 * O menu.
 *
 * Tinha quinze entradas, três delas duplicadas ou vazias: **Fornecedores** aparecia
 * aqui e como separador das Compras, **Histórico de Sessões** aqui e como separador do
 * POS (nos dois casos era o mesmo componente montado em dois sítios), e
 * **Configurações** apontava para um placeholder que nunca foi construído. **Produtos**
 * e **Stock** eram a mesma matéria vista de dois ângulos, e **Salários** vivia fora do
 * RH quando é RH.
 *
 * Ficam onze, sem duplicados. O que saiu continua alcançável: as rotas antigas
 * redireccionam para o separador respectivo.
 */
const navGroups: NavGroup[] = [
  {
    chave: 'gestao',
    items: [
      { chave: 'dashboard', icon: LayoutDashboard, path: '/dashboard', permissao: PERMISSAO_DA_PAGINA['/dashboard'], soPelaPermissao: true },
      { chave: 'empresas', icon: Building2, path: '/empresas', roles: ['SUPER_ADMIN'] },
      // Ao lado de Empresas porque é a origem delas: um pedido aprovado é uma empresa nova.
      { chave: 'adesoes', icon: Inbox, path: '/adesoes', roles: ['SUPER_ADMIN'] },
      // O catálogo global do que uma empresa pode contratar — plataforma, não operação.
      { chave: 'modulos', icon: Blocks, path: '/modulos', roles: ['SUPER_ADMIN'] },
      { chave: 'utilizadores', icon: Users, path: '/utilizadores', permissao: PERMISSAO_DA_PAGINA['/utilizadores'], soPelaPermissao: true },
      // Só o Super Admin da plataforma, que edita lá os perfis de sistema e não tem
      // Configurações da Empresa. Numa empresa, as Permissões são um separador das
      // Configurações (10/12/2026) e saíram daqui.
      { chave: 'permissoes', icon: Settings, path: '/permissoes', roles: ['SUPER_ADMIN'] },
      // A própria empresa, não a lista de clientes da plataforma (essa é «empresas», acima).
      // Continua também pelo cargo: o gestor escolhe lá o seu relatório diário de vendas, que
      // o servidor aceita pelo cargo (`RolesGuard`), sem permissão do perfil. Aparece também a
      // quem só pode gerir as Permissões, que vivem lá.
      {
        chave: 'configuracoesEmpresa',
        icon: Settings,
        path: '/configuracoes-empresa',
        roles: [...ACESSO_AS_CONFIGURACOES.cargos],
        permissao: [ACESSO_AS_CONFIGURACOES.geral, ACESSO_AS_CONFIGURACOES.permissoes],
      },
    ]
  },
  {
    chave: 'operacao',
    items: [
      { chave: 'vendas', icon: Store, path: '/vendas', permissao: PERMISSAO_DA_PAGINA['/vendas'], soPelaPermissao: true },
      { chave: 'crm', icon: UserSquare, path: '/crm', permissao: PERMISSAO_DA_PAGINA['/crm'], soPelaPermissao: true },
      { chave: 'promocao', icon: Percent, path: '/promocoes', permissao: PERMISSAO_DA_PAGINA['/promocoes'], soPelaPermissao: true },
      { chave: 'precificacao', icon: Tag, path: '/precificacao', permissao: PERMISSAO_DA_PAGINA['/precificacao'], soPelaPermissao: true },
      { chave: 'financeiro', icon: BarChart2, path: '/financeiro', permissao: PERMISSAO_DA_PAGINA['/financeiro'], soPelaPermissao: true },
      // Produtos e Stock numa entrada: o catálogo é o primeiro separador.
      { chave: 'stock', icon: Package, path: '/stock', permissao: PERMISSAO_DA_PAGINA['/stock'], soPelaPermissao: true },
      { chave: 'armazens', icon: Box, path: '/armazens', permissao: PERMISSAO_DA_PAGINA['/armazens'], soPelaPermissao: true },
      // O workflow real por trás das oportunidades que o painel de Necessidades
      // mostra (DT01 §12/§15.1): aprovar, expedir, receber.
      { chave: 'transferencias', icon: ArrowLeftRight, path: '/transferencias', permissao: PERMISSAO_DA_PAGINA['/transferencias'], soPelaPermissao: true },
      // A loja online (Compra Fácil) num só item: pedidos, entregas, estafetas, acertos, zonas e
      // procura são separadores. Visível a quem vê pelo menos um (o POS vê a fila de pedidos,
      // porque o levantamento fecha exactamente como uma venda de balcão).
      { chave: 'ecommerce', icon: PackageCheck, path: '/e-commerce', permissao: PERMISSAO_DA_PAGINA['/e-commerce'], soPelaPermissao: true },
      // Necessidades **antes** de Requisições: é o painel que detecta o que precisa de
      // decisão e encaminha para lá — a requisição nasce de uma necessidade, não o
      // contrário (DT01 1).
      { chave: 'necessidades', icon: AlertTriangle, path: '/compras/necessidades', permissao: PERMISSAO_DA_PAGINA['/compras/necessidades'], soPelaPermissao: true },
      // Requisições **antes** de Compras, e é a ordem do processo: primeiro decide-se a
      // quem comprar, depois emite-se a ordem. A ordem inversa no menu sugeriria que a
      // requisição é um detalhe da ordem, quando é o contrário.
      { chave: 'requisicoes', icon: ClipboardList, path: '/requisicoes', permissao: PERMISSAO_DA_PAGINA['/requisicoes'], soPelaPermissao: true },
      // Compras leva Fornecedores como separador.
      { chave: 'compras', icon: ShoppingCart, path: '/compras', permissao: PERMISSAO_DA_PAGINA['/compras'], soPelaPermissao: true },
      // O perfil Armazenista não tem `facturas_fornecedor`: quem recebe mercadoria não deve
      // libertar o pagamento dela.
      { chave: 'conferencia', icon: Scale, path: '/conferencia', permissao: PERMISSAO_DA_PAGINA['/conferencia'], soPelaPermissao: true },
      { chave: 'lojas', icon: Store, path: '/lojas', permissao: PERMISSAO_DA_PAGINA['/lojas'], soPelaPermissao: true },
    ]
  },
  {
    chave: 'empresa',
    items: [
      // Salários, que era entrada própria, vive aqui. Dentro da secção, o separador de
      // colaboradores é condicionado.
      { chave: 'rh', icon: UserSquare, path: '/rh', permissao: PERMISSAO_DA_PAGINA['/rh'], soPelaPermissao: true },
      { chave: 'historico', icon: History, path: '/historico' },
    ]
  }
];

interface SidebarProps {
  isCollapsed: boolean;
  /** Quando true, o Sidebar está a ser renderizado como drawer mobile (sem botão collapse) */
  isMobileDrawer?: boolean;
}

export function Sidebar({ isCollapsed, isMobileDrawer = false }: SidebarProps) {
  const { t } = useTranslation('shell');
  const { user, hasRole, logout } = useAuth();
  const { hasPermission } = usePermissions();

  /**
   * Fora do modo suporte, o Super Admin vê só o que é da plataforma (plano §4.15, S3). Não tem
   * empresa: vendas, stock ou caixa ou lhe mostravam as de todos os clientes misturadas, ou
   * davam erro. Para operar numa empresa entra em modo suporte — e aí `user.role` já é ADMIN
   * (ver `useAuth`), pelo que o filtro não se aplica e vê os menus dela.
   */
  const visivel = (item: NavItem) =>
    entradaVisivel(
      item,
      (roles) => hasRole(roles as Role[]),
      (p) => hasPermission(...(p.split(':') as [string, string])),
    ) &&
    (user?.role !== 'SUPER_ADMIN' || ROTAS_DA_PLATAFORMA.has(item.path));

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
  const { toggleSidebarCollapse, closeMobileMenu } = useUIStore();
  const { toggleOpen: toggleCopilot } = useCopilotStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const instalacao = useInstalacao(PWA_DO_SISTEMA.manifest);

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
        'fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-slate-200 transition-all duration-300',
        // Em drawer mobile, sempre expanded (width fixa)
        isMobileDrawer ? 'w-72' : isCollapsed ? 'w-20' : 'w-64',
      )}
    >
      {/* Logo / Marca ────────────────────────────────────────────── */}
      <div
        className={cn(
          'flex items-center pt-6 pb-4',
          isCollapsed && !isMobileDrawer ? 'justify-center px-0' : 'justify-between px-6',
        )}
      >
        <div
          className={cn(
            'flex items-center gap-3',
            isCollapsed && !isMobileDrawer ? 'hidden' : 'flex',
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">CB</span>
          </div>
          <div>
            <h2 className="text-slate-900 font-bold text-base leading-none">ControlBusiness</h2>
          </div>
        </div>

        {/* Desktop: botão de colapso. Mobile drawer: botão de fechar */}
        {isMobileDrawer ? (
          <button
            onClick={closeMobileMenu}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label={t('menu.fechar')}
          >
            <X size={20} />
          </button>
        ) : (
          <button
            onClick={toggleSidebarCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label={isCollapsed ? t('menu.expandir') : t('menu.colapsar')}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        )}
      </div>

      {/* Navegação ────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 pb-6 custom-scrollbar">
        {navGroups.map((group, idx) => {
          // Um só item aceso: o mais específico (ver `caminhoActivo`).
          const itemAberto = caminhoActivo(
            location.pathname,
            navGroups.flatMap((g) => g.items.filter(visivel).map((i) => i.path)),
          );
          const visibleItems = group.items.filter(visivel);

          if (visibleItems.length === 0) return null;

          // Em modo colapsado (desktop), mostramos apenas o Ícone sem label de grupo
          const showLabel = !isCollapsed || isMobileDrawer;

          return (
            <div key={idx} className="mb-6">
              {showLabel ? (
                <h3 className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t(`menu.grupo.${group.chave}`)}
                </h3>
              ) : (
                <div className="h-4" />
              )}
              <ul className="space-y-1">
                {visibleItems.map((item) => {
                  const isActive = item.path === itemAberto;
                  const Icon = item.icon;
                  const collapsed = isCollapsed && !isMobileDrawer;

                  return (
                    <li key={item.path}>
                      <NavLink
                         to={item.path}
                         title={collapsed ? t(`menu.item.${item.chave}`) : undefined}
                         className={cn(
                           'flex items-center rounded-lg text-sm font-medium transition-all duration-150 group',
                           collapsed ? 'justify-center py-3' : 'justify-between px-3 py-2',
                           isActive
                             ? 'bg-slate-100 text-slate-900'
                             : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                         )}
                      >
                        <div className={cn('flex items-center', collapsed ? 'gap-0' : 'gap-3')}>
                          <Icon
                            size={collapsed ? 20 : 18}
                            className={cn(
                              'flex-shrink-0 transition-colors',
                              isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600',
                            )}
                          />
                          {!collapsed && <span className="truncate">{t(`menu.item.${item.chave}`)}</span>}
                        </div>

                        {/* O selo das adesões é âmbar e não verde: é trabalho à espera, não
                            uma novidade a celebrar. Zero não mostra selo nenhum — um «0»
                            permanente treina quem o vê a ignorar o sítio onde o número
                            aparece. */}
                        {!collapsed && item.path === '/adesoes' && adesoesPendentes ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            {adesoesPendentes}
                          </span>
                        ) : !collapsed && item.badge ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200">
                            {item.badge}
                          </span>
                        ) : null}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        
        {/* Assistente IA ──────────────────────────────────────────────── */}
        {podeUsarMayra(hasRole) && (
        <div className="mt-4 pt-4 border-t border-slate-100 mb-2">
          <button
            onClick={toggleCopilot}
            className={cn(
              'w-full flex items-center rounded-lg text-sm font-medium transition-all duration-150 group',
              (isCollapsed && !isMobileDrawer) ? 'justify-center py-3' : 'justify-between px-3 py-2',
              'text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 shadow-sm'
            )}
            title={(isCollapsed && !isMobileDrawer) ? t('menu.assistente_mayra') : undefined}
          >
            <div className={cn('flex items-center', (isCollapsed && !isMobileDrawer) ? 'gap-0' : 'gap-3')}>
              <Sparkles
                size={(isCollapsed && !isMobileDrawer) ? 20 : 18}
                className="flex-shrink-0 text-indigo-600 group-hover:scale-110 transition-transform"
              />
              {(!isCollapsed || isMobileDrawer) && <span className="truncate font-semibold">{t('menu.assistente_mayra')}</span>}
            </div>
          </button>
        </div>
        )}
      </nav>

      {/* A língua no telemóvel. O selector do cabeçalho esconde-se abaixo de `sm` por falta
          de espaço, e sem este o POS, que se usa no telemóvel, ficava sem forma de trocar. */}
      {isMobileDrawer && (
        <div className="border-t border-slate-200 px-4 py-2 sm:hidden">
          <SelectorIdioma aoMudar={definirIdiomaApi} />
        </div>
      )}

      {/* O convite para instalar. Dispensado, continua no menu do utilizador, em baixo. */}
      {(!isCollapsed || isMobileDrawer) && (
        <AjudaDeInstalacao
          manifest={PWA_DO_SISTEMA.manifest}
          chaveDispensado="sistema.instalar.dispensado"
          textos={t('instalar', { returnObjects: true })}
          className="mx-4 mb-3 gap-2 rounded-xl p-3"
        />
      )}

      {/* Utilizador (Rodapé) ──────────────────────────────────────── */}
      {user && (
        <div className="relative p-4 border-t border-slate-200 bg-white">

          {/* Menu Dropdown de Perfil */}
          {showProfileMenu && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden animate-in slide-in-from-bottom-2">
              {instalacao.estado !== 'nao' && (
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (instalacao.estado === 'pronta') void instalacao.instalar();
                    else toast(t('instalar.ios'), { duration: 10000 });
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                >
                  <Download size={16} /> {t('instalar.titulo')}
                </button>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left"
              >
                <LogOut size={16} /> {t('menu.terminar_sessao')}
              </button>
            </div>
          )}

          <div
            className={cn(
              'flex items-center cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors',
              isCollapsed && !isMobileDrawer ? 'justify-center' : 'justify-between',
            )}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            title={isCollapsed && !isMobileDrawer ? t('menu.perfil') : undefined}
          >
            <div
              className={cn(
                'flex items-center gap-3',
                isCollapsed && !isMobileDrawer && 'justify-center w-full',
              )}
            >
              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
                <span className="text-slate-700 text-sm font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              {(!isCollapsed || isMobileDrawer) && (
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 text-sm font-semibold truncate leading-none">{user.name}</p>
                  <p className="text-slate-500 text-xs truncate mt-1">{user.code}</p>
                </div>
              )}
            </div>
            {(!isCollapsed || isMobileDrawer) && <MoreVertical size={16} className="text-slate-400" />}
          </div>
        </div>
      )}
    </aside>
  );
}
