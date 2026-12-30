/** A pesquisa global do cabeçalho — DT01 §7.1. */

export type TipoResultadoPesquisa = 'PRODUTO' | 'FORNECEDOR' | 'REQUISICAO' | 'SOURCING' | 'ORDEM_COMPRA';

export interface ResultadoPesquisa {
  tipo: TipoResultadoPesquisa;
  id: string;
  titulo: string;
  subtitulo: string | null;
}

export interface ResultadosPesquisaGlobal {
  produtos: ResultadoPesquisa[];
  fornecedores: ResultadoPesquisa[];
  requisicoes: ResultadoPesquisa[];
  sourcing: ResultadoPesquisa[];
  ordensCompra: ResultadoPesquisa[];
  total: number;
}

/**
 * A secção de cada tipo de resultado. Quem decide o destino é `destinoDoResultado`, que tem em
 * conta as permissões e se a pessoa está no PDV.
 *
 * Só a rota da secção — nenhuma das páginas de destino lê um parâmetro de id na URL
 * para abrir automaticamente um item específico (confirmado em `StockListPage` e
 * `PurchasesPage`, que só leem `tab`). Prometer que abre o registo exacto seria
 * enganoso; abre-se a secção certa, e a pesquisa local de cada ecrã faz o resto.
 */
export const ROTA_POR_TIPO: Record<TipoResultadoPesquisa, string> = {
  PRODUTO: '/stock',
  FORNECEDOR: '/compras?tab=fornecedores',
  REQUISICAO: '/requisicoes',
  SOURCING: '/requisicoes',
  ORDEM_COMPRA: '/compras',
};

