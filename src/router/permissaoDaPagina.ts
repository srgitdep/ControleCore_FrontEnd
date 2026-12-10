import { destinoDoCargo } from './destinoDoCargo';

/**
 * A permissão que abre cada página da empresa — a mesma no menu (`Sidebar.tsx`) e na rota
 * (`router/index.tsx`), para os dois não divergirem.
 *
 * Fora do componente para ter testes: o projecto corre os testes em `node`, sem DOM.
 *
 * ## Só pela permissão
 *
 * O servidor não aceita ninguém pelo cargo nestas páginas: só pela permissão do perfil
 * (ADMIN e SUPER_ADMIN passam sempre, e o `hasPermission` diz-lhes sempre que sim). Até
 * 08/12/2026 o menu e algumas rotas abriam-se também pelo cargo, e várias rotas não tinham
 * guarda nenhuma — quem não tinha a permissão via a página e cada pedido dava 403.
 *
 * Basta **uma** das permissões de uma página. A ordem das chaves é a do menu, e é a que
 * `destinoInicial` percorre.
 *
 * Fora daqui, de propósito: as Configurações da Empresa (o gestor escolhe lá o relatório
 * diário, que o servidor aceita pelo cargo), as páginas da plataforma (só SUPER_ADMIN, pelo
 * cargo) e o Histórico (aberto a todos).
 */
export const PERMISSAO_DA_PAGINA = {
  '/dashboard': 'read:dashboard',
  // O Ponto de Venda: «Caixas / POS» e «Vendas» são duas linhas da matriz.
  '/vendas': ['read:vendas', 'read:caixas'],
  '/crm': 'read:clientes',
  '/promocoes': 'read:promocao',
  '/precificacao': 'read:precificacao',
  '/financeiro': 'read:financeiro',
  '/stock': 'read:stock',
  // Redirecciona para o separador de produtos do Stock; é onde o Armazenista aterra.
  '/produtos': 'read:stock',
  '/armazens': 'read:armazens',
  '/transferencias': 'read:stock',
  '/e-commerce': 'read:pedidos_commerce',
  '/compras/necessidades': 'read:necessidades',
  '/requisicoes': 'read:requisicoes',
  '/compras': 'read:compras',
  '/conferencia': 'read:facturas_fornecedor',
  '/lojas': 'read:lojas',
  '/rh': 'read:rh',
  '/utilizadores': 'read:users',
  '/permissoes': 'manage:users',
} as const satisfies Record<string, string | readonly string[]>;

export type PaginaComPermissao = keyof typeof PERMISSAO_DA_PAGINA;

/**
 * Quem abre as Configurações da Empresa — a mesma regra no menu (`Sidebar.tsx`), na rota
 * (`router/index.tsx`) e nos separadores (`separadoresDasConfiguracoes.ts`).
 *
 * Fica fora de `PERMISSAO_DA_PAGINA` porque também abre pelo cargo: o gestor escolhe lá o seu
 * relatório diário, que o servidor aceita pelo cargo (`RolesGuard`).
 *
 * Desde 10/12/2026 as Permissões são um separador desta página e saíram do menu das empresas;
 * a permissão delas também abre a página, para quem só tinha essa não perder o acesso.
 */
export const ACESSO_AS_CONFIGURACOES = {
  /** O separador Geral, pelo cargo. */
  cargos: ['ADMIN', 'MANAGER'],
  /** O separador Geral, pela permissão do perfil. */
  geral: 'manage:empresa',
  /** O separador Permissões: a mesma permissão de quando era uma página do menu. */
  permissoes: PERMISSAO_DA_PAGINA['/permissoes'],
} as const;

/** A página aberta a todos, para quem não pode abrir nenhuma das outras. */
export const PAGINA_SEM_PERMISSAO = '/historico';

function permissoesDe(pagina: PaginaComPermissao): readonly string[] {
  const exigida: string | readonly string[] = PERMISSAO_DA_PAGINA[pagina];
  return typeof exigida === 'string' ? [exigida] : exigida;
}

/** Se quem tem estas permissões abre a página. Uma página fora do mapa não se decide aqui. */
export function paginaPermitida(
  caminho: string,
  temPermissao: (permissao: string) => boolean,
): boolean {
  if (!(caminho in PERMISSAO_DA_PAGINA)) return true;
  return permissoesDe(caminho as PaginaComPermissao).some(temPermissao);
}

/**
 * Onde a pessoa aterra ao entrar (e quando uma rota a recusa e a manda para `/`).
 *
 * Primeiro a página do cargo (`destinoDoCargo`); se o perfil não a abre, a primeira do menu
 * que abre; se nenhuma, o Histórico. Sem isto, um gestor cujo perfil não tem o Dashboard
 * ia para `/dashboard`, era recusado, mandado para `/` e de volta para `/dashboard`, sem fim.
 */
export function destinoInicial(
  role: string | undefined,
  temPermissao: (permissao: string) => boolean,
): string {
  const doCargo = destinoDoCargo(role);
  if (paginaPermitida(doCargo, temPermissao)) return doCargo;

  const paginas = Object.keys(PERMISSAO_DA_PAGINA) as PaginaComPermissao[];
  return (
    paginas.find((pagina) => permissoesDe(pagina).some(temPermissao)) ?? PAGINA_SEM_PERMISSAO
  );
}
