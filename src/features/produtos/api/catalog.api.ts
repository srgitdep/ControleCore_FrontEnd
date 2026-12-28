import { api } from '@/shared/config';
import type { Product, Category } from '@/features/produtos';

export interface ProdutoFornecedor {
  produtoId: string;
  fornecedorId: string;
  referenciaFornecedor?: string | null;
  custoCompra: number;
  fornecedor: { nome: string };
}

export interface ProdutoImagem {
  id: string;
  url: string | null;
  ordem: number;
  isPrincipal: boolean;
}

export interface ProductDetail extends Product {
  fornecedores?: ProdutoFornecedor[];
  /** A imagem carregada por upload real (Docs/plano_feature_compra_facil.md §4.10). */
  imagens?: ProdutoImagem[];
}

export interface AddFornecedorProdutoDto {
  fornecedorId: string;
  referenciaFornecedor?: string;
  custoCompra: number;
}

export interface CategoriaDto {
  nome: string;
  descricao?: string;
  imagemUrl?: string;
  isActive?: boolean;
}

/**
 * Os campos que se conseguem ler de uma fotografia de produto.
 *
 * Todos opcionais, e é o ponto: o servidor devolve **só** o que passou a validação. Um
 * campo ausente significa que a IA não o leu, ou leu mal — nos dois casos fica em branco
 * para a pessoa preencher, em vez de entrar no catálogo com um valor que ninguém viu.
 *
 * Não há preços aqui de propósito. Uma fotografia não sabe quanto custou o produto.
 */
export interface DadosExtraidosDeFoto {
  nome?: string;
  marca?: string;
  codigoBarras?: string;
  peso?: number;
  unidadeMedida?: string;
  descricao?: string;
  /** Já casada com as categorias da empresa; ausente se nenhuma correspondeu. */
  categoriaId?: string;
  categoriaSugerida?: string;
}

export interface RespostaExtracaoFoto {
  dados: DadosExtraidosDeFoto;
  /** O que a IA leu mas foi recusado, com a razão — para a UI poder explicar. */
  recusados: { campo: string; valor: string; motivo: string }[];
  imagensAnalisadas: number;
  /** `true` quando nenhuma fotografia deu resultado aproveitável. */
  semResultado: boolean;
}

/**
 * O que se envia ao criar um produto.
 *
 * Explícito em vez de `Partial<Product>` porque a criação aceita três campos que o
 * produto não tem: o armazém onde dar entrada e as quantidades iniciais. Vivem no
 * `Stock`, não no `Produto`.
 *
 * O `ValidationPipe` do backend corre com `forbidNonWhitelisted`, pelo que um campo a
 * mais faz o pedido falhar inteiro. Tipar aqui apanha isso na compilação em vez de em
 * produção — o hook usava `data: any` e deixava passar qualquer coisa.
 */
export interface CreateProductPayload extends Partial<Product> {
  /** Armazém onde dar entrada do stock inicial. Exige os dois campos seguintes. */
  armazemId?: string;
  quantidadeInicial?: number;
  /** Ponto de reposição neste armazém. Zero significa «sem mínimo definido». */
  stockMinimo?: number;
  /**
   * Confirma que é outro produto, apesar do aviso de duplicado. Sem ele, o backend
   * recusa (409 `produto.duplicado`) se existir um activo com o mesmo nome ou código.
   */
  confirmarDuplicado?: boolean;
}

/** Um produto que o produto a criar provavelmente duplica — `GET /produtos/duplicados`. */
export interface ProdutoDuplicado {
  id: string;
  nome: string;
  codigoBarras: string | null;
  sku: string | null;
  precoVenda: number;
  motivo: 'CODIGO_BARRAS' | 'CODIGO_BARRAS_SEMELHANTE' | 'NOME';
  /** Todas as posições, mesmo a zero: é numa delas que se dá entrada. */
  stocks: Array<{ id: string; currentQuantity: number; loja: string; armazem: string }>;
}

export interface ProductListParams {
  search?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
  /**
   * Restringe `stocks` aos armazéns desta loja. O PDV passa a loja do caixa aberto:
   * sem isto recebia as posições de todas as lojas e mostrava como seu o saldo de outra.
   */
  lojaId?: string;
  /** Só produtos activos. O PDV usa-o; a gestão de produtos precisa de ver todos. */
  activos?: boolean;
  /** Primeiro e último dia do cadastro (`AAAA-MM-DD`, inclusive, hora de Maputo). */
  registadoDe?: string;
  registadoAte?: string;
  /** Só o que existe neste armazém (com saldo ou mínimo); `stocks` traz só o dele. */
  armazemId?: string;
}

export const catalogApi = {
  getCategories: async () => {
    const { data } = await api.get<Category[]>('/categorias');
    return data;
  },

  /** Produtos activos com o mesmo nome, ou código igual até ao último dígito. */
  getDuplicados: async (params: { nome?: string; codigoBarras?: string }) => {
    const { data } = await api.get<ProdutoDuplicado[]>('/produtos/duplicados', { params });
    return data;
  },

  getProducts: async (params?: ProductListParams) => {
    // O backend aceita search=, que mapeia para nome, SKU e código de barras.
    //
    // A resposta vem como `{ data, meta: { total, page, limit, totalPages } }`, mas o
    // tipo declarado aqui dizia `{ data, total }` — pelo que `total` era sempre
    // `undefined` e a paginação da listagem ficava presa em "página 1 de 1", com o
    // botão "Próxima" permanentemente desactivado. Normaliza-se aqui, que é onde o
    // contrato com o backend pertence, em vez de cada ecrã ir buscar a `meta`.
    const { data } = await api.get<{
      data: Product[];
      meta?: { total: number; page: number; limit: number; totalPages: number };
      total?: number;
    }>('/produtos', { params });

    return {
      data: data.data,
      total: data.meta?.total ?? data.total ?? 0,
      totalPages: data.meta?.totalPages ?? 1,
    };
  },

  /**
   * Lê os dados de um produto a partir de fotografias da embalagem.
   *
   * Não grava nada: devolve o que a IA conseguiu ler, já validado no servidor, para
   * preencher o formulário. Aceita várias imagens porque a informação está repartida pela
   * embalagem — o nome na frente, o código de barras na face de trás.
   *
   * `FormData` e não JSON: são ficheiros binários, e convertê-los para base64 no cliente
   * aumentaria o corpo do pedido em cerca de um terço sem ganho nenhum.
   */
  extrairDeFoto: async (imagens: File[]): Promise<RespostaExtracaoFoto> => {
    const form = new FormData();
    for (const img of imagens) form.append('imagens', img);

    const { data } = await api.post<RespostaExtracaoFoto>('/produtos/extrair-de-foto', form, {
      // O `Content-Type` fica ao browser: ele acrescenta o `boundary` que o multipart
      // exige, e defini-lo à mão sem o `boundary` faz o servidor recusar o corpo.
      headers: { 'Content-Type': undefined as unknown as string },
      // A leitura de quatro imagens por um modelo de visão passa dos 10 s por defeito do
      // axios; o pedido era cancelado antes de a resposta chegar.
      timeout: 90_000,
    });

    return data;
  },

  /**
   * Um produto pelo código de barras exacto.
   *
   * ## Porque não procurar na lista já carregada
   *
   * O POS tem uma lista de produtos em memória, mas está filtrada pela pesquisa e
   * limitada a 50 linhas — é a grelha que o operador vê. Procurar aí falha sempre que o
   * produto lido não estiver nessa fatia: com uma pesquisa activa, ou num catálogo com
   * mais de 50 produtos, um código válido dava «produto não encontrado».
   *
   * O `search` do backend compara com nome, SKU **e** código de barras, mas por
   * `contains` — pelo que devolve também produtos cujo código apenas *contém* o lido.
   * A igualdade exacta é verificada aqui, porque um código lido é um código completo, e
   * acrescentar ao carrinho o produto errado é pior do que não encontrar nenhum.
   */
  getProductByBarcode: async (codigo: string): Promise<Product | null> => {
    const { data } = await api.get<{ data: Product[] }>('/produtos', {
      params: { search: codigo, limit: 10 },
    });

    const candidatos = data.data ?? [];
    return (
      candidatos.find((p) => p.codigoBarras === codigo) ??
      candidatos.find((p) => p.sku === codigo) ??
      null
    );
  },

  /** O produto com as suas relações — inclui `fornecedores`, que a listagem não traz. */
  getProduct: async (id: string): Promise<ProductDetail> => {
    const { data } = await api.get<ProductDetail>(`/produtos/${id}`);
    return data;
  },

  updateProduct: async (id: string, productData: Partial<Product>) => {
    const { data } = await api.patch<Product>(`/produtos/${id}`, productData);
    return data;
  },

  createProduct: async (productData: CreateProductPayload) => {
    const { data } = await api.post<Product>('/produtos', productData);
    return data;
  },

  deleteProduct: async (id: string) => {
    const { data } = await api.delete(`/produtos/${id}`);
    return data;
  },

  /**
   * Carrega a imagem principal do produto para o object storage — substitui o
   * "cole aqui um URL" (Docs/plano_feature_compra_facil.md §4.10). Servidor
   * converte sempre para WebP; devolve já um URL pronto a mostrar.
   */
  carregarImagemProduto: async (produtoId: string, ficheiro: File): Promise<ProdutoImagem> => {
    const form = new FormData();
    form.append('imagem', ficheiro);

    const { data } = await api.post<ProdutoImagem>(`/produtos/${produtoId}/imagens`, form, {
      headers: { 'Content-Type': undefined as unknown as string },
    });
    return data;
  },

  removerImagemProduto: async (produtoId: string, imagemId: string) => {
    await api.delete(`/produtos/${produtoId}/imagens/${imagemId}`);
  },

  definirImagemPrincipal: async (produtoId: string, imagemId: string) => {
    await api.patch(`/produtos/${produtoId}/imagens/${imagemId}/principal`);
  },

  reordenarImagensProduto: async (produtoId: string, imagemIds: string[]) => {
    await api.patch(`/produtos/${produtoId}/imagens/reordenar`, { imagemIds });
  },

  // ─── Fornecedores do produto ────────────────────────────────────────────────
  //
  // Um produto pode ter mais do que um fornecedor, cada um com o seu preço de custo e
  // referência. É informação de compra e não aparece na listagem do catálogo — só no
  // detalhe, e só interessa a quem decide onde comprar.

  addFornecedorProduto: async (produtoId: string, dto: AddFornecedorProdutoDto) => {
    const { data } = await api.post<ProdutoFornecedor>(`/produtos/${produtoId}/fornecedores`, dto);
    return data;
  },

  updateFornecedorProduto: async (
    produtoId: string,
    fornecedorId: string,
    dto: AddFornecedorProdutoDto,
  ) => {
    const { data } = await api.put<ProdutoFornecedor>(
      `/produtos/${produtoId}/fornecedores/${fornecedorId}`,
      dto,
    );
    return data;
  },

  removeFornecedorProduto: async (produtoId: string, fornecedorId: string) => {
    await api.delete(`/produtos/${produtoId}/fornecedores/${fornecedorId}`);
  },

  // ─── Categorias ──────────────────────────────────────────────────────────────

  createCategory: async (dto: CategoriaDto) => {
    const { data } = await api.post<Category>('/categorias', dto);
    return data;
  },

  updateCategory: async (id: string, dto: Partial<CategoriaDto>) => {
    const { data } = await api.patch<Category>(`/categorias/${id}`, dto);
    return data;
  },

  /** Recusado pelo backend se houver produtos na categoria. */
  deleteCategory: async (id: string) => {
    await api.delete(`/categorias/${id}`);
  },
};
