export interface Category {
  id: string;
  empresaId: string;
  nome: string;
  imagemUrl?: string; // Usado para os botões do POS
  createdAt: string;
  updatedAt: string;
}

/** Uma linha da ficha técnica — «Marca → Widds», «Potência → 18W». */
export interface EspecificacaoProduto {
  nome: string;
  valor: string;
}

export interface Product {
  id: string;
  empresaId: string;
  categoriaId?: string;
  nome: string;
  descricao?: string;
  /** A ficha técnica, pela ordem a mostrar. `null`/ausente é o mesmo que lista vazia. */
  especificacoes?: EspecificacaoProduto[] | null;
  codigoBarras?: string;
  sku?: string;
  imagemUrl?: string;
  /** Na lista vem só a principal, com URL já assinado; o detalhe traz a galeria completa. */
  imagens?: { id: string; url: string | null; ordem: number; isPrincipal: boolean }[];
  precoCusto: number;
  precoVenda: number;
  /**
   * Só na listagem com `lojaId` (PDV): o preço base do produto. Aí `precoVenda` já é o
   * preço efectivo da loja — o que a venda vai cobrar.
   */
  precoVendaBase?: number;
  /**
   * Preço de atacado (sem IVA) a partir de `quantidadeMinimaAtacado` na mesma linha. Os dois
   * juntos ou nenhum; vale o mais baixo entre ele e o preço base (`precoDaLinha`).
   */
  precoAtacado?: number | null;
  quantidadeMinimaAtacado?: number | null;
  margemLucro: number;
  taxaIva: number;
  unidadeMedida: string;
  peso?: number;
  isWeighable: boolean;
  isActive: boolean;

  /**
   * Controlo de lote e validade.
   *
   * `temValidade` torna a data obrigatória na entrada de mercadoria deste produto — é o que
   * garante que existem dados para vigiar. `diasAvisoValidade` é `null` quando o produto não
   * define nada, e então usa-se a omissão do domínio (45 dias): o prazo útil de um iogurte
   * não é o de uma conserva, por isso é por produto e não uma constante global.
   *
   * Opcionais no tipo porque respostas de endpoints antigos podem não os trazer.
   */
  temValidade?: boolean;
  rastreavelPorLote?: boolean;
  diasAvisoValidade?: number | null;

  createdAt: string;
  updatedAt: string;
  
  categoria?: Category;

  /** Saldos por armazém, devolvidos na listagem para o POS aferir disponibilidade. */
  stocks?: ProductStock[];
}

export interface ProductStock {
  armazemId: string;
  currentQuantity: number;
  armazem?: {
    /** Ausente em respostas de um servidor anterior a este campo. */
    nome?: string;
    tipo: string;
    isActive: boolean;
  };
}
