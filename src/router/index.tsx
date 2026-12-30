import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RaizDoRouter } from './RaizDoRouter';
import { PaginaAEspera } from './PaginaAEspera';
import { ErroDaPagina } from './ErroDaPagina';
import { NaLinguaEscolhida } from './NaLinguaEscolhida';
import { pagina } from './pagina';
// A página pública e as de entrada vêm logo: são as primeiras que alguém vê.
import { LandingPage } from '@/pages/LandingPage';
import {
  LoginPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  PrimeiroAcessoPage,
  useAuth,
  usePermissions,
} from '@/features/auth';
import { ACESSO_AS_CONFIGURACOES, PERMISSAO_DA_PAGINA, destinoInicial } from './permissaoDaPagina';
import type { PaginaComPermissao } from './permissaoDaPagina';

function RootRedirectOrLanding() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  if (!user) return <NaLinguaEscolhida><LandingPage /></NaLinguaEscolhida>;

  // A regra vive em `permissaoDaPagina.ts` — tem testes, e é o destino que o login, o
  // primeiro acesso e uma rota recusada também usam ao mandar para `/`. Tem de dar uma
  // página que a pessoa abre: senão a rota recusava-a, mandava-a para `/` e de volta.
  return (
    <Navigate
      to={destinoInicial(user.role, (p) => hasPermission(...(p.split(':') as [string, string])))}
      replace
    />
  );
}

/**
 * Páginas que só abrem com a permissão do perfil — a mesma que o menu verifica
 * (`permissaoDaPagina.ts`). O cargo não chega: o servidor também não aceita ninguém por ele.
 */
function soComPermissao(pagina: PaginaComPermissao, rotas: RouteObject[]): RouteObject {
  return {
    element: <ProtectedRoute requiredPermission={PERMISSAO_DA_PAGINA[pagina]} />,
    children: rotas,
  };
}

const rotas: RouteObject[] = [
  // ──────────────── Rotas Públicas (não requerem autenticação) ───────────────────────────
  { path: '/',                 element: <RootRedirectOrLanding /> },
  { path: '/landing',          element: <LandingPage /> },
  { path: '/en',               element: <RootRedirectOrLanding /> },
  { path: '/zh',               element: <RootRedirectOrLanding /> },
  {
    element: <NaLinguaEscolhida><Outlet /></NaLinguaEscolhida>,
    children: ['/precos', '/en/pricing', '/zh/pricing'].map((path) => (
      { path, ...pagina('PrecosPage', () => import('@/pages/PrecosPage')) }
    )),
  },
  { path: '/software-para-supermercados-e-lojas', ...pagina('SoftwareParaLojasPage', () => import('@/pages/SoftwareParaLojasPage')) },
  { path: '/controlo-de-stock', ...pagina('ControloDeStockPage', () => import('@/pages/ControloDeStockPage')) },
  { path: '/perguntas-frequentes', ...pagina('PerguntasFrequentesPage', () => import('@/pages/PerguntasFrequentesPage')) },
  { path: '/termos',           ...pagina('TermosPage', () => import('@/pages/TermosPage')) },
  { path: '/privacidade',      ...pagina('PrivacidadePage', () => import('@/pages/PrivacidadePage')) },
  { path: '/login',            element: <LoginPage /> },

  // ─── Criar conta ────────────────────────────────────────────────────────────────
  //
  // A bifurcação antes do formulário, porque os dois registos criam coisas diferentes:
  // o do comprador cria um **pedido** que alguém aprova — a aprovação provisiona um
  // tenant com plano facturável — e o do fornecedor cria a conta na hora, porque o que
  // ela dá acesso é a uma vitrine vazia.
  //
  // Alcançável da landing page, que é o que o pedido exigia: sem isto o único caminho
  // para o registo de fornecedor era escrever o URL à mão.
  { path: '/criar-conta',            ...pagina('EscolherTipoContaPage', () => import('@/features/adesao/pages/EscolherTipoContaPage')) },
  { path: '/criar-conta/comprador',  ...pagina('PedirAdesaoPage', () => import('@/features/adesao/pages/PedirAdesaoPage')) },
  { path: '/recuperar-senha',  element: <ForgotPasswordPage /> },
  { path: '/redefinir-senha',  element: <ResetPasswordPage /> },
  // Fora do `ProtectedRoute` de propósito: é ele que manda para aqui quem tem de mudar a senha provisória.
  { path: '/primeiro-acesso',  element: <PrimeiroAcessoPage /> },

  // ── Portal do Fornecedor ──────────────────────────────────────────────────
  //
  // Fora do `ProtectedRoute` de propósito. Esse guarda exige um `User` do lado
  // comprador — com `role` e `empresaId` — e um fornecedor não tem nenhum dos dois.
  //
  // O registo e a entrada são públicos porque um fornecedor que ainda não está na
  // plataforma não tem conta para entrar; se dependesse de um convite, o mercado só
  // cresceria à velocidade a que os compradores se lembrassem de convidar.
  //
  // As rotas de dentro são guardadas pelo `PortalLayout`, que verifica a sessão do
  // portal contra o servidor e redirecciona para `/fornecedor/entrar` — e não para
  // `/login`, que é o formulário do código de funcionário onde um fornecedor nunca
  // conseguiria entrar.
  // ── Mercado público ───────────────────────────────────────────────────────
  //
  // Sem autenticação nenhuma, e é o motor de aquisição: quem entra a comparar
  // fornecedores sai a experimentar o ControlBusiness. Nada de nenhuma empresa compradora
  // aparece aqui — a fronteira está no backend, e estas páginas só conseguem chamar o
  // repositório partilhado.
  { path: '/mercado',                          ...pagina('MercadoPage', () => import('@/features/mercado/pages/MercadoPage')) },
  { path: '/mercado/fornecedores/:organizacaoId', ...pagina('FichaFornecedorPage', () => import('@/features/mercado/pages/FichaFornecedorPage')) },

  // ── Aplicação do estafeta ─────────────────────────────
  //
  // Fora do `ProtectedRoute` de propósito, como `/loja` e `/fornecedor`: esse guarda exige um `User` do lado
  // funcionário, e um estafeta não o é — a sua sessão é o cookie `tokenEstafeta`, com guarda próprio no
  // backend. O `EstafetaLayout` confirma essa sessão contra o servidor e manda entrar em `/login` (o ecrã
  // único, onde o código `E####` entra). É a única parte do sistema instalável como PWA.
  //
  // Estas rotas importam o barrel, ao contrário das outras: assim as páginas vão todas no mesmo ficheiro, e o
  // estafeta que abriu a aplicação com rede consegue mudar de página sem ela.
  {
    path: '/estafeta',
    ...pagina('EstafetaLayout', () => import('@/features/estafeta-app')),
    children: [
      { index: true, ...pagina('MinhasEntregasPage', () => import('@/features/estafeta-app')) },
      { path: 'entregas/:id', ...pagina('EntregaPage', () => import('@/features/estafeta-app')) },
      // O assistente de documentos (plano §4.9): a única rota que quem ainda não completou o registo alcança.
      { path: 'onboarding', ...pagina('OnboardingPage', () => import('@/features/estafeta-app')) },
    ],
  },
  // O registo de quem quer trabalhar como estafeta (plano §4.9). **Público e fora do `EstafetaLayout`** — o layout manda
  // para `/login` quem não tem sessão, e quem se está a registar ainda não tem. Abre a sessão no servidor ao concluir.
  { path: '/estafeta/registo', ...pagina('RegistoEstafetaPage', () => import('@/features/estafeta-app')) },

  // ── Compra Fácil ──────────────────────────────────────────────────────────
  //
  // Fora do `ProtectedRoute` de propósito, pela mesma razão do portal do fornecedor:
  // esse guarda exige um `User` do lado funcionário, e um cliente final não tem um
  // nem nunca vai ter — a sua sessão é a `ContaCliente`, com cookie e guarda
  // próprios no backend (Docs/plano_compra_facil.md §4.7). `CompraFacilSessao`
  // confirma essa sessão contra o servidor a cada montagem, como o `PortalLayout`
  // já faz para o fornecedor.
  {
    path: '/loja',
    ...pagina('LojaPublicaLayout', () => import('@/features/compra-facil/components/LojaPublicaLayout')),
    children: [
      {
        ...pagina('CompraFacilSessao', () => import('@/features/compra-facil/components/CompraFacilSessao')),
        children: [
          { index: true, ...pagina('LojaHomePage', () => import('@/features/compra-facil/pages/LojaHomePage')) },
          { path: ':lojaId', ...pagina('CatalogoPage', () => import('@/features/compra-facil/pages/CatalogoPage')) },
          { path: ':lojaId/produtos/:produtoId', ...pagina('ProdutoDetalhePage', () => import('@/features/compra-facil/pages/ProdutoDetalhePage')) },
          { path: ':lojaId/carrinho', ...pagina('CarrinhoPage', () => import('@/features/compra-facil/pages/CarrinhoPage')) },
          { path: ':lojaId/checkout', ...pagina('CheckoutPage', () => import('@/features/compra-facil/pages/CheckoutPage')) },
          { path: ':lojaId/entrar', ...pagina('EntrarContaPage', () => import('@/features/compra-facil/pages/EntrarContaPage')) },
          { path: ':lojaId/criar-conta', ...pagina('CriarContaPage', () => import('@/features/compra-facil/pages/CriarContaPage')) },
          { path: ':lojaId/pedidos', ...pagina('MeusPedidosPage', () => import('@/features/compra-facil/pages/MeusPedidosPage')) },
          { path: ':lojaId/notificacoes', ...pagina('NotificacoesPage', () => import('@/features/compra-facil/pages/NotificacoesPage')) },
          { path: ':lojaId/pedidos/:pedidoId', ...pagina('PedidoDetalhePage', () => import('@/features/compra-facil/pages/PedidoDetalhePage')) },
          { path: ':lojaId/favoritos', ...pagina('FavoritosPage', () => import('@/features/compra-facil/pages/FavoritosPage')) },
          { path: ':lojaId/moradas', ...pagina('MoradasPage', () => import('@/features/compra-facil/pages/MoradasPage')) },
        ],
      },
    ],
  },

  { path: '/fornecedor/registar', ...pagina('RegistarFornecedorPage', () => import('@/features/portal-fornecedor/pages/RegistarFornecedorPage')) },
  { path: '/fornecedor/entrar',   ...pagina('EntrarPortalPage', () => import('@/features/portal-fornecedor/pages/EntrarPortalPage')) },
  {
    path: '/fornecedor',
    ...pagina('PortalLayout', () => import('@/features/portal-fornecedor/components/PortalLayout')),
    children: [
      { index: true,            ...pagina('VitrinePage', () => import('@/features/portal-fornecedor/pages/VitrinePage')) },
      { path: 'documentos',     ...pagina('DocumentosPage', () => import('@/features/portal-fornecedor/pages/DocumentosPage')) },
      { path: 'zonas',          ...pagina('ZonasPage', () => import('@/features/portal-fornecedor/pages/ZonasPage')) },
      { path: 'perfil',         ...pagina('PerfilPage', () => import('@/features/portal-fornecedor/pages/PerfilPage')) },
      { path: 'importar',       ...pagina('ImportarCatalogoPage', () => import('@/features/portal-fornecedor/pages/ImportarCatalogoPage')) },
    ],
  },

  // ──────────────── Rotas Protegidas (requerem autenticação) ─────────────────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        ...pagina('AppLayout', () => import('@/app/layout/AppLayout')),
        children: [

          // Dashboard
          soComPermissao('/dashboard', [{ path: '/dashboard', ...pagina('DashboardPage', () => import('@/features/dashboard/pages/DashboardPage')) }]),

          // Gestão do Sistema
          {
            path: '/empresas',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, ...pagina('EmpresasPage', () => import('@/features/empresas/pages/EmpresasPage')) }]
          },
          // O catálogo global de módulos que as empresas contratam — plataforma, não
          // uma empresa, por isso ao lado de Empresas e não dentro do RH/Operação.
          {
            path: '/modulos',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, ...pagina('ModulosPage', () => import('@/features/modulos/pages/ModulosPage')) }]
          },
          // A fila de adesões vive ao lado das empresas porque é a origem delas: um
          // pedido aprovado **é** uma empresa nova. Só SUPER_ADMIN, e não por escolha do
          // frontend — o backend leva o `RolesGuard` porque o `PermissoesGuard` dá bypass
          // a qualquer ADMIN, que passaria a poder criar empresas na plataforma.
          {
            path: '/adesoes',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, ...pagina('AdesoesPage', () => import('@/features/adesao/pages/AdesoesPage')) }]
          },
          soComPermissao('/utilizadores', [{ path: '/utilizadores', ...pagina('UsersPage', () => import('@/features/users/pages/UsersPage')) }]),
          soComPermissao('/permissoes', [{ path: '/permissoes', ...pagina('PaginaDasPermissoes', () => import('./PaginaDasPermissoes')) }]),
          {
            // As configurações da própria empresa (não a lista de clientes da
            // plataforma, essa é `/empresas`, Super Admin). EDITAR_EMPRESA no backend
            // já aceita o ADMIN da própria empresa — aqui só se condiciona o menu/rota.
            // Continua também pelo cargo: o gestor escolhe aqui o seu relatório diário,
            // que o servidor aceita pelo cargo (`RolesGuard`). As Permissões são um
            // separador desta página, e a permissão delas também a abre.
            path: '/configuracoes-empresa',
            element: (
              <ProtectedRoute
                roles={[...ACESSO_AS_CONFIGURACOES.cargos]}
                permissaoAlternativa={[ACESSO_AS_CONFIGURACOES.geral, ACESSO_AS_CONFIGURACOES.permissoes]}
              />
            ),
            children: [{ index: true, ...pagina('ConfiguracoesEmpresaPage', () => import('@/pages/settings/ConfiguracoesEmpresaPage')) }]
          },

          // Módulos â€â€ em desenvolvimento
          // ─── Produtos e Stock ───────────────────────────────────────────
          // O catálogo passou a separador da secção Stock. `/produtos` redirecciona:
          // `RootRedirectOrLanding` envia STOCK_KEEPER e USER para lá depois do login,
          // e há ligações gravadas (favoritos, respostas antigas da Mayra) que apontam
          // para aqui.
          soComPermissao('/stock', [
            { path: '/produtos',      ...pagina('ProductListPage', () => import('@/features/produtos/pages/ProductListPage')) },
            { path: '/stock',         ...pagina('StockListPage', () => import('@/features/stock/pages/StockListPage')) },
            { path: '/stock/:id',     ...pagina('StockDetailsPage', () => import('@/features/stock/pages/StockDetailsPage')) },
          ]),
          soComPermissao('/armazens', [{ path: '/armazens', ...pagina('ArmazensPage', () => import('@/features/armazens/pages/ArmazensPage')) }]),

          // ─── Compras ────────────────────────────────────────────────────
          // Fornecedores estava em dois lugares: uma entrada de menu com CRUD completo
          // e um separador aqui que era uma tabela só de leitura. Fica só no separador,
          // agora completo.
          // Necessidades vive antes de Compras: é o painel que detecta o que precisa de
          // decisão e encaminha para a requisição — DT01 1.
          soComPermissao('/compras/necessidades', [
            { path: '/compras/necessidades', ...pagina('NecessidadesPage', () => import('@/features/necessidades/pages/NecessidadesPage')) },
            // Histórico (DT01 §15.3) e Centro de Alertas (§15.4): ecrãs próprios,
            // atravessando todas as necessidades e todas as lojas, e não um separador
            // do painel operacional — que mostra só a fila activa de uma loja.
            { path: '/compras/necessidades/historico', ...pagina('HistoricoNecessidadesPage', () => import('@/features/necessidades/pages/HistoricoNecessidadesPage')) },
            { path: '/compras/necessidades/alertas', ...pagina('AlertasPage', () => import('@/features/necessidades/pages/AlertasPage')) },
          ]),
          soComPermissao('/transferencias', [{ path: '/transferencias', ...pagina('TransferenciasPage', () => import('@/features/transferencias/pages/TransferenciasPage')) }]),
          soComPermissao('/promocoes', [{ path: '/promocoes', ...pagina('PromocoesPage', () => import('@/features/promocoes/pages/PromocoesPage')) }]),
          soComPermissao('/precificacao', [{ path: '/precificacao', ...pagina('PrecificacaoPage', () => import('@/features/precificacao/pages/PrecificacaoPage')) }]),
          // E-Commerce: pedidos do Compra Fácil, entregas, estafetas, acertos, zonas e procura
          // online num só ecrã com separadores (`?tab=`). Eram sete rotas planas e sete entradas
          // de menu. A protecção fina é do backend (@ModuloNecessario('commerce') + @Permissao) e
          // do <Can> dentro de cada separador; a página filtra os separadores por papel.
          soComPermissao('/e-commerce', [{ path: '/e-commerce', ...pagina('ECommercePage', () => import('@/features/ecommerce/pages/ECommercePage')) }]),
          // As rotas antigas redireccionam: há notificações (`destinoDaNotificacao`), o painel e
          // ligações gravadas que ainda apontam para elas.
          { path: '/commerce/pedidos', element: <Navigate to="/e-commerce?tab=pedidos" replace /> },
          { path: '/entregas', element: <Navigate to="/e-commerce?tab=entregas" replace /> },
          { path: '/entregas/estafetas', element: <Navigate to="/e-commerce?tab=estafetas" replace /> },
          { path: '/entregas/acertos', element: <Navigate to="/e-commerce?tab=acertos" replace /> },
          { path: '/entregas/zonas', element: <Navigate to="/e-commerce?tab=zonas" replace /> },
          { path: '/procura', element: <Navigate to="/e-commerce?tab=procura" replace /> },
          { path: '/procura/sistema', element: <Navigate to="/e-commerce?tab=procura_sistema" replace /> },
          soComPermissao('/compras', [{ path: '/compras', ...pagina('PurchasesPage', () => import('@/features/compras/pages/PurchasesPage')) }]),
          // As requisições vivem em rota própria e não como separador de Compras.
          //
          // São a fase **anterior** à ordem de compra — o documento que existe antes de haver
          // fornecedor — e enterrá-las num separador de «Compras» faria parecer que são mais
          // uma vista das ordens. O backend verifica cada acção; a rota pede a leitura.
          soComPermissao('/requisicoes', [
            { path: '/requisicoes',   ...pagina('RequisicoesPage', () => import('@/features/b2b/pages/RequisicoesPage')) },
            { path: '/requisicoes/pesos', ...pagina('PesosSourcingPage', () => import('@/features/b2b/pages/PesosSourcingPage')) },
          ]),
          // Conferência é secção própria e não separador das Compras: quem regista a
          // factura não a pode aprovar, e juntá-las no mesmo ecrã convidaria a que fosse
          // a mesma pessoa a fazer as duas coisas.
          soComPermissao('/conferencia', [{ path: '/conferencia', ...pagina('ConferenciaPage', () => import('@/features/conferencia/pages/ConferenciaPage')) }]),
          { path: '/fornecedores',  element: <Navigate to="/compras?tab=fornecedores" replace /> },
          // A vitrine de um fornecedor específico — dentro do `AppLayout`, e não junto às
          // rotas públicas do mercado: exige sessão e o módulo B2B, e mostra dados
          // comerciais (e-mail, telefone) que a ficha pública do mercado não expõe.
          { path: '/fornecedores/:organizacaoId/vitrine', ...pagina('FornecedorVitrinePage', () => import('@/features/fornecedores/pages/FornecedorVitrinePage')) },

          // ─── Vendas ─────────────────────────────────────────────────────
          // `/sessoes-historico` era o mesmo componente que o POS já monta no seu
          // separador «Histórico», e só era alcançável pelo menu.
          soComPermissao('/vendas', [{ path: '/vendas', ...pagina('POSPage', () => import('@/features/vendas/pages/POSPage')) }]),
          { path: '/sessoes-historico', element: <Navigate to="/vendas" replace /> },

          soComPermissao('/lojas', [{ path: '/lojas', ...pagina('LojasPage', () => import('@/features/lojas/pages/LojasPage')) }]),
          soComPermissao('/crm', [
            { path: '/crm',           ...pagina('ClientesPage', () => import('@/features/crm/pages/ClientesPage')) },
            { path: '/clientes',      ...pagina('ClientesPage', () => import('@/features/crm/pages/ClientesPage')) },
          ]),
          // Módulo Financeiro — o servidor pede `VER_FINANCEIRO` a todos (salvo ADMIN).
          soComPermissao('/financeiro', [{ path: '/financeiro', ...pagina('FinanceiroDashboardPage', () => import('@/features/financeiro/pages/FinanceiroDashboardPage')) }]),
          // ─── Recursos Humanos ───────────────────────────────────────────
          // Eram três rotas planas, e `/rh/escalas` era inalcançável pela interface:
          // sem entrada no menu e sem nenhuma página a apontar-lhe. As três passam a
          // separadores; as rotas antigas redireccionam para o separador respectivo.
          //
          // Abre com `read:rh` (o perfil Gestor tem-na); o separador de colaboradores é que
          // se condiciona dentro da página.
          soComPermissao('/rh', [{ path: '/rh', ...pagina('RecursosHumanosPage', () => import('@/features/hr/pages/RecursosHumanosPage')) }]),
          { path: '/rh/escalas',    element: <Navigate to="/rh?tab=escalas" replace /> },
          { path: '/rh/salarios',   element: <Navigate to="/rh?tab=salarios" replace /> },

          // `/configuracoes` apontava para um placeholder de treze linhas que nunca foi
          // construído. A rota redirecciona para o painel; `/permissoes`, que está em
          // `pages/settings/`, é independente e não foi afectada.
          { path: '/configuracoes', element: <Navigate to="/dashboard" replace /> },
          { path: '/historico',     ...pagina('HistoryPage', () => import('@/features/history/pages/HistoryPage')) },
        ],
      },
    ],
  },

  // Rota fallback
  { path: '*', element: <Navigate to="/" replace /> },
];

// Uma raiz comum, sem caminho: o sinal de «a carregar» e o ecrã de erro valem para todas.
export const router = createBrowserRouter([
  {
    element: <RaizDoRouter />,
    ErrorBoundary: ErroDaPagina,
    HydrateFallback: PaginaAEspera,
    children: rotas,
  },
]);

/** Resolve quando a primeira página já se descarregou (com ou sem erro) e se pode desenhar. */
export function rotaPronta(): Promise<void> {
  if (router.state.initialized) return Promise.resolve();
  return new Promise((resolver) => {
    const deixarDeOuvir = router.subscribe((estado) => {
      if (!estado.initialized) return;
      deixarDeOuvir();
      resolver();
    });
  });
}
