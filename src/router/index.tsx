import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '@/app/layout/AppLayout';
import { LoginPage, ForgotPasswordPage, ResetPasswordPage, PrimeiroAcessoPage } from '@/features/auth';
import { LandingPage } from '@/pages/LandingPage';
import { PrecosPage } from '@/pages/PrecosPage';
import { DashboardPage } from '@/features/dashboard';
import { EmpresasPage } from '@/features/empresas';
import { ModulosPage } from '@/features/modulos';
import { UsersPage } from '@/features/users';
import { HistoryPage } from '@/features/history';
import { ProductListPage } from '@/features/produtos';
import { PermissionsPage } from '@/pages/settings/PermissionsPage';
import { ConfiguracoesEmpresaPage } from '@/pages/settings/ConfiguracoesEmpresaPage';
import { POSPage } from '@/features/vendas';
import { LojasPage } from '@/features/lojas';
import { StockListPage } from '@/features/stock';
import { StockDetailsPage } from '@/features/stock';
import { ClientesPage } from '@/features/crm';
import { FinanceiroDashboardPage } from '@/features/financeiro';
import { PurchasesPage } from '@/features/compras';
import { NecessidadesPage, HistoricoNecessidadesPage, AlertasPage } from '@/features/necessidades';
import { TransferenciasPage } from '@/features/transferencias';
import { PromocoesPage } from '@/features/promocoes';
import { PrecificacaoPage } from '@/features/precificacao';
import { ECommercePage } from '@/features/ecommerce';
import {
  EntregaPage,
  EstafetaLayout,
  MinhasEntregasPage,
  OnboardingPage,
  RegistoEstafetaPage,
} from '@/features/estafeta-app';
import { RequisicoesPage, PesosSourcingPage } from '@/features/b2b';
import {
  PortalLayout,
  RegistarFornecedorPage,
  EntrarPortalPage,
  VitrinePage,
  DocumentosPage,
  ZonasPage,
  PerfilPage,
  ImportarCatalogoPage,
} from '@/features/portal-fornecedor';
import { MercadoPage, FichaFornecedorPage } from '@/features/mercado';
import {
  CompraFacilSessao,
  LojaPublicaLayout,
  LojaHomePage,
  CatalogoPage,
  ProdutoDetalhePage,
  CarrinhoPage,
  CheckoutPage,
  EntrarContaPage,
  CriarContaPage,
  MeusPedidosPage,
  NotificacoesPage,
  PedidoDetalhePage,
  FavoritosPage,
  MoradasPage,
} from '@/features/compra-facil';
import {
  AdesoesPage,
  EscolherTipoContaPage,
  PedirAdesaoPage,
} from '@/features/adesao';
import { ConferenciaPage } from '@/features/conferencia';
import { FornecedorVitrinePage } from '@/features/fornecedores';
import { ArmazensPage } from '@/features/armazens';
import { RecursosHumanosPage } from '@/features/hr';
import { useAuth, usePermissions } from '@/features/auth';
import { ACESSO_AS_CONFIGURACOES, PERMISSAO_DA_PAGINA, destinoInicial } from './permissaoDaPagina';
import type { PaginaComPermissao } from './permissaoDaPagina';

function RootRedirectOrLanding() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  if (!user) return <LandingPage />;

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

/**
 * `/permissoes`. Numa empresa, as Permissões são um separador das Configurações da Empresa
 * (10/12/2026), e o endereço antigo — favoritos, ou o `destinoInicial` de quem só tem
 * `manage:users` — abre esse separador. O Super Admin da plataforma não tem Configurações da
 * Empresa: continua a editar aqui os perfis de sistema.
 */
function PaginaDasPermissoes() {
  const { hasRole } = useAuth();
  if (hasRole(['SUPER_ADMIN'])) return <PermissionsPage />;
  return <Navigate to="/configuracoes-empresa?tab=permissoes" replace />;
}

export const router = createBrowserRouter([
  // ──────────────── Rotas Públicas (não requerem autenticação) ───────────────────────────
  { path: '/',                 element: <RootRedirectOrLanding /> },
  { path: '/landing',          element: <LandingPage /> },
  { path: '/precos',           element: <PrecosPage /> },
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
  { path: '/criar-conta',            element: <EscolherTipoContaPage /> },
  { path: '/criar-conta/comprador',  element: <PedirAdesaoPage /> },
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
  { path: '/mercado',                          element: <MercadoPage /> },
  { path: '/mercado/fornecedores/:organizacaoId', element: <FichaFornecedorPage /> },

  // ── Aplicação do estafeta ─────────────────────────────
  //
  // Fora do `ProtectedRoute` de propósito, como `/loja` e `/fornecedor`: esse guarda exige um `User` do lado
  // funcionário, e um estafeta não o é — a sua sessão é o cookie `tokenEstafeta`, com guarda próprio no
  // backend. O `EstafetaLayout` confirma essa sessão contra o servidor e manda entrar em `/login` (o ecrã
  // único, onde o código `E####` entra). É a única parte do sistema instalável como PWA.
  {
    path: '/estafeta',
    element: <EstafetaLayout />,
    children: [
      { index: true, element: <MinhasEntregasPage /> },
      { path: 'entregas/:id', element: <EntregaPage /> },
      // O assistente de documentos (plano §4.9): a única rota que quem ainda não completou o registo alcança.
      { path: 'onboarding', element: <OnboardingPage /> },
    ],
  },
  // O registo de quem quer trabalhar como estafeta (plano §4.9). **Público e fora do `EstafetaLayout`** — o layout manda
  // para `/login` quem não tem sessão, e quem se está a registar ainda não tem. Abre a sessão no servidor ao concluir.
  { path: '/estafeta/registo', element: <RegistoEstafetaPage /> },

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
    element: <LojaPublicaLayout />,
    children: [
      {
        element: <CompraFacilSessao />,
        children: [
          { index: true, element: <LojaHomePage /> },
          { path: ':lojaId', element: <CatalogoPage /> },
          { path: ':lojaId/produtos/:produtoId', element: <ProdutoDetalhePage /> },
          { path: ':lojaId/carrinho', element: <CarrinhoPage /> },
          { path: ':lojaId/checkout', element: <CheckoutPage /> },
          { path: ':lojaId/entrar', element: <EntrarContaPage /> },
          { path: ':lojaId/criar-conta', element: <CriarContaPage /> },
          { path: ':lojaId/pedidos', element: <MeusPedidosPage /> },
          { path: ':lojaId/notificacoes', element: <NotificacoesPage /> },
          { path: ':lojaId/pedidos/:pedidoId', element: <PedidoDetalhePage /> },
          { path: ':lojaId/favoritos', element: <FavoritosPage /> },
          { path: ':lojaId/moradas', element: <MoradasPage /> },
        ],
      },
    ],
  },

  { path: '/fornecedor/registar', element: <RegistarFornecedorPage /> },
  { path: '/fornecedor/entrar',   element: <EntrarPortalPage /> },
  {
    path: '/fornecedor',
    element: <PortalLayout />,
    children: [
      { index: true,            element: <VitrinePage /> },
      { path: 'documentos',     element: <DocumentosPage /> },
      { path: 'zonas',          element: <ZonasPage /> },
      { path: 'perfil',         element: <PerfilPage /> },
      { path: 'importar',       element: <ImportarCatalogoPage /> },
    ],
  },

  // ──────────────── Rotas Protegidas (requerem autenticação) ─────────────────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [

          // Dashboard
          soComPermissao('/dashboard', [{ path: '/dashboard', element: <DashboardPage /> }]),

          // Gestão do Sistema
          {
            path: '/empresas',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, element: <EmpresasPage /> }]
          },
          // O catálogo global de módulos que as empresas contratam — plataforma, não
          // uma empresa, por isso ao lado de Empresas e não dentro do RH/Operação.
          {
            path: '/modulos',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, element: <ModulosPage /> }]
          },
          // A fila de adesões vive ao lado das empresas porque é a origem delas: um
          // pedido aprovado **é** uma empresa nova. Só SUPER_ADMIN, e não por escolha do
          // frontend — o backend leva o `RolesGuard` porque o `PermissoesGuard` dá bypass
          // a qualquer ADMIN, que passaria a poder criar empresas na plataforma.
          {
            path: '/adesoes',
            element: <ProtectedRoute roles={['SUPER_ADMIN']} />,
            children: [{ index: true, element: <AdesoesPage /> }]
          },
          soComPermissao('/utilizadores', [{ path: '/utilizadores', element: <UsersPage /> }]),
          soComPermissao('/permissoes', [{ path: '/permissoes', element: <PaginaDasPermissoes /> }]),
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
            children: [{ index: true, element: <ConfiguracoesEmpresaPage /> }]
          },

          // Módulos â€â€ em desenvolvimento
          // ─── Produtos e Stock ───────────────────────────────────────────
          // O catálogo passou a separador da secção Stock. `/produtos` redirecciona:
          // `RootRedirectOrLanding` envia STOCK_KEEPER e USER para lá depois do login,
          // e há ligações gravadas (favoritos, respostas antigas da Mayra) que apontam
          // para aqui.
          soComPermissao('/stock', [
            { path: '/produtos',      element: <ProductListPage /> },
            { path: '/stock',         element: <StockListPage /> },
            { path: '/stock/:id',     element: <StockDetailsPage /> },
          ]),
          soComPermissao('/armazens', [{ path: '/armazens', element: <ArmazensPage /> }]),

          // ─── Compras ────────────────────────────────────────────────────
          // Fornecedores estava em dois lugares: uma entrada de menu com CRUD completo
          // e um separador aqui que era uma tabela só de leitura. Fica só no separador,
          // agora completo.
          // Necessidades vive antes de Compras: é o painel que detecta o que precisa de
          // decisão e encaminha para a requisição — DT01 1.
          soComPermissao('/compras/necessidades', [
            { path: '/compras/necessidades', element: <NecessidadesPage /> },
            // Histórico (DT01 §15.3) e Centro de Alertas (§15.4): ecrãs próprios,
            // atravessando todas as necessidades e todas as lojas, e não um separador
            // do painel operacional — que mostra só a fila activa de uma loja.
            { path: '/compras/necessidades/historico', element: <HistoricoNecessidadesPage /> },
            { path: '/compras/necessidades/alertas', element: <AlertasPage /> },
          ]),
          soComPermissao('/transferencias', [{ path: '/transferencias', element: <TransferenciasPage /> }]),
          soComPermissao('/promocoes', [{ path: '/promocoes', element: <PromocoesPage /> }]),
          soComPermissao('/precificacao', [{ path: '/precificacao', element: <PrecificacaoPage /> }]),
          // E-Commerce: pedidos do Compra Fácil, entregas, estafetas, acertos, zonas e procura
          // online num só ecrã com separadores (`?tab=`). Eram sete rotas planas e sete entradas
          // de menu. A protecção fina é do backend (@ModuloNecessario('commerce') + @Permissao) e
          // do <Can> dentro de cada separador; a página filtra os separadores por papel.
          soComPermissao('/e-commerce', [{ path: '/e-commerce', element: <ECommercePage /> }]),
          // As rotas antigas redireccionam: há notificações (`destinoDaNotificacao`), o painel e
          // ligações gravadas que ainda apontam para elas.
          { path: '/commerce/pedidos', element: <Navigate to="/e-commerce?tab=pedidos" replace /> },
          { path: '/entregas', element: <Navigate to="/e-commerce?tab=entregas" replace /> },
          { path: '/entregas/estafetas', element: <Navigate to="/e-commerce?tab=estafetas" replace /> },
          { path: '/entregas/acertos', element: <Navigate to="/e-commerce?tab=acertos" replace /> },
          { path: '/entregas/zonas', element: <Navigate to="/e-commerce?tab=zonas" replace /> },
          { path: '/procura', element: <Navigate to="/e-commerce?tab=procura" replace /> },
          { path: '/procura/sistema', element: <Navigate to="/e-commerce?tab=procura_sistema" replace /> },
          soComPermissao('/compras', [{ path: '/compras', element: <PurchasesPage /> }]),
          // As requisições vivem em rota própria e não como separador de Compras.
          //
          // São a fase **anterior** à ordem de compra — o documento que existe antes de haver
          // fornecedor — e enterrá-las num separador de «Compras» faria parecer que são mais
          // uma vista das ordens. O backend verifica cada acção; a rota pede a leitura.
          soComPermissao('/requisicoes', [
            { path: '/requisicoes',   element: <RequisicoesPage /> },
            { path: '/requisicoes/pesos', element: <PesosSourcingPage /> },
          ]),
          // Conferência é secção própria e não separador das Compras: quem regista a
          // factura não a pode aprovar, e juntá-las no mesmo ecrã convidaria a que fosse
          // a mesma pessoa a fazer as duas coisas.
          soComPermissao('/conferencia', [{ path: '/conferencia', element: <ConferenciaPage /> }]),
          { path: '/fornecedores',  element: <Navigate to="/compras?tab=fornecedores" replace /> },
          // A vitrine de um fornecedor específico — dentro do `AppLayout`, e não junto às
          // rotas públicas do mercado: exige sessão e o módulo B2B, e mostra dados
          // comerciais (e-mail, telefone) que a ficha pública do mercado não expõe.
          { path: '/fornecedores/:organizacaoId/vitrine', element: <FornecedorVitrinePage /> },

          // ─── Vendas ─────────────────────────────────────────────────────
          // `/sessoes-historico` era o mesmo componente que o POS já monta no seu
          // separador «Histórico», e só era alcançável pelo menu.
          soComPermissao('/vendas', [{ path: '/vendas', element: <POSPage /> }]),
          { path: '/sessoes-historico', element: <Navigate to="/vendas" replace /> },

          soComPermissao('/lojas', [{ path: '/lojas', element: <LojasPage /> }]),
          soComPermissao('/crm', [
            { path: '/crm',           element: <ClientesPage /> },
            { path: '/clientes',      element: <ClientesPage /> },
          ]),
          // Módulo Financeiro — o servidor pede `VER_FINANCEIRO` a todos (salvo ADMIN).
          soComPermissao('/financeiro', [{ path: '/financeiro', element: <FinanceiroDashboardPage /> }]),
          // ─── Recursos Humanos ───────────────────────────────────────────
          // Eram três rotas planas, e `/rh/escalas` era inalcançável pela interface:
          // sem entrada no menu e sem nenhuma página a apontar-lhe. As três passam a
          // separadores; as rotas antigas redireccionam para o separador respectivo.
          //
          // Abre com `read:rh` (o perfil Gestor tem-na); o separador de colaboradores é que
          // se condiciona dentro da página.
          soComPermissao('/rh', [{ path: '/rh', element: <RecursosHumanosPage /> }]),
          { path: '/rh/escalas',    element: <Navigate to="/rh?tab=escalas" replace /> },
          { path: '/rh/salarios',   element: <Navigate to="/rh?tab=salarios" replace /> },

          // `/configuracoes` apontava para um placeholder de treze linhas que nunca foi
          // construído. A rota redirecciona para o painel; `/permissoes`, que está em
          // `pages/settings/`, é independente e não foi afectada.
          { path: '/configuracoes', element: <Navigate to="/dashboard" replace /> },
          { path: '/historico',     element: <HistoryPage /> },
        ],
      },
    ],
  },

  // Rota fallback
  { path: '*', element: <Navigate to="/" replace /> },
]);
