import axios from 'axios';
import { api, enviarLinguaActiva } from '@/shared/config';

/**
 * O catálogo público do Compra Fácil: instância própria, sem credenciais.
 *
 * Mesmo padrão de `mercado.api.ts` — um visitante sem conta tem de conseguir folhear a
 * loja antes de decidir criar conta, e a instância `api` partilhada atiraria qualquer
 * 401 para o fluxo de sessão do ControlBusiness, que não existe aqui.
 */
const catalogoApi = axios.create({
  baseURL: api.defaults.baseURL,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});
enviarLinguaActiva(catalogoApi);

export interface LojaCommerce {
  id: string;
  nome: string;
  endereco: string | null;
  cidade: string | null;
  /** Há entrega ao domicílio nesta loja (activa, com coordenadas e zona). */
  entregaDisponivel: boolean;
}

export interface ProdutoLoja {
  id: string;
  nome: string;
  descricao: string | null;
  /** Sem IVA e já com o desconto de uma promoção activa, quando há uma. A base do preço. */
  precoVenda: number;
  /**
   * O que o cliente **paga** por unidade: o preço a cobrar mais o IVA, como no POS. É o que a
   * montra mostra e o carrinho soma — o servidor calcula o mesmo total no pedido, com a mesma conta.
   */
  precoComIva: number;
  /** O preço sem desconto (e sem IVA), só quando há uma promoção activa — senão `null`. */
  precoOriginal: number | null;
  /** O preço sem desconto, com IVA — para o riscado ao lado do preço promocional. */
  precoOriginalComIva: number | null;
  percentualDesconto: number | null;
  /**
   * Atacado: a partir de `quantidadeMinimaAtacado` na mesma linha, cada unidade sai a
   * `precoAtacadoComIva` — ou ao preço normal, se for mais baixo (promoção). Nulos sem atacado.
   * Opcionais por compatibilidade com respostas antigas.
   */
  precoAtacado?: number | null;
  precoAtacadoComIva?: number | null;
  quantidadeMinimaAtacado?: number | null;
  taxaIva: number;
  unidadeMedida: string;
  isWeighable: boolean;
  categoria: { id: string; nome: string } | null;
  imagemUrl: string | null;
  imagens: { url: string; ordem: number; isPrincipal: boolean }[];
  quantidadeDisponivel: number;
  disponivel: boolean;
}

/** O detalhe de um produto: o cartão mais a ficha técnica, que só vem aqui. */
export interface ProdutoLojaDetalhe extends ProdutoLoja {
  especificacoes: { nome: string; valor: string }[];
}

export interface PaginaProdutos {
  data: ProdutoLoja[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

/** Um cartão do mercado: o mesmo `ProdutoLoja`, mais a loja concreta para onde o clique leva. */
export interface ProdutoMercado extends ProdutoLoja {
  lojaId: string;
  lojaNome: string;
}

export interface PaginaProdutosMercado {
  data: ProdutoMercado[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export const catalogo = {
  listarLojas: async () => {
    const { data } = await catalogoApi.get<LojaCommerce[]>('/commerce/lojas');
    return data;
  },

  listarProdutos: async (
    lojaId: string,
    filtros?: { search?: string; categoryId?: string; page?: number; limit?: number },
  ) => {
    const { data } = await catalogoApi.get<PaginaProdutos>(
      `/commerce/lojas/${lojaId}/produtos`,
      { params: filtros },
    );
    return data;
  },

  obterProduto: async (lojaId: string, produtoId: string) => {
    const { data } = await catalogoApi.get<ProdutoLojaDetalhe>(
      `/commerce/lojas/${lojaId}/produtos/${produtoId}`,
    );
    return data;
  },

  /** Produtos de todas as lojas — a página inicial do mercado. */
  listarProdutosMercado: async (filtros?: {
    search?: string;
    categoria?: string;
    page?: number;
    limit?: number;
  }) => {
    const { data } = await catalogoApi.get<PaginaProdutosMercado>('/commerce/produtos', {
      params: filtros,
    });
    return data;
  },

  /** Nomes de categoria distintos entre todas as lojas, para o filtro do mercado. */
  listarCategoriasMercado: async () => {
    const { data } = await catalogoApi.get<string[]>('/commerce/categorias');
    return data;
  },
};
