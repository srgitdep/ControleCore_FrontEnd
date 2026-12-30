import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import i18n from '@/i18n';
import type { Product } from '@/features/produtos';
// Directo, e não do barrel: uma store não deve puxar páginas e modais do módulo de produtos.
import { urlImagemProduto } from '@/features/produtos/utils/imagem';
import type { Cliente } from '@/features/crm';
import type { MetodoPagamento } from '../api/vendas.api';
import { precoDaLinha } from '@/shared/utils/precoAtacado';
import { novoUuid } from '@/shared/utils/novoUuid';

// ──â”€ Types ────────────────────────────────────────────────────────────────â”€

export interface CartItem {
  id: string;
  nome: string;
  precoVenda: number;
  imagemUrl?: string;
  taxaIva: number;
  cartQuantity: number;
  desconto: number; // Desconto por linha, em MZN
  /** Saldo disponível no ponto de venda quando o item foi adicionado. */
  stockDisponivel?: number;
  /** O atacado do produto — ver `precoUnitarioDoItem`. */
  precoAtacado?: number | null;
  quantidadeMinimaAtacado?: number | null;
}

/**
 * O preço unitário que a linha vai cobrar: o do produto na loja, ou o de atacado quando a
 * quantidade chega ao mínimo (o mais baixo dos dois). É a mesma regra do servidor
 * (`ProcessarVendaUseCase`), para o total no ecrã ser o que se cobra.
 */
export function precoUnitarioDoItem(item: CartItem): number {
  return precoDaLinha(item.precoVenda, item, item.cartQuantity);
}

/**
 * Saldo do produto no armazém que serve de ponto de venda, seguindo a mesma regra
 * do backend: o armazém activo do tipo "Venda"; se a loja tiver um só armazém
 * activo, é esse. Devolve `undefined` quando a informação não veio na resposta,
 * caso em que a validação de disponibilidade é deixada ao backend.
 */
export function getStockDisponivel(product: Product): number | undefined {
  if (!product.stocks) return undefined;

  const activos = product.stocks.filter((s) => s.armazem?.isActive !== false);
  if (activos.length === 0) return 0;

  const deVenda = activos.filter((s) => s.armazem?.tipo?.toUpperCase() === 'VENDA');
  if (deVenda.length === 1) return deVenda[0].currentQuantity;
  if (activos.length === 1) return activos[0].currentQuantity;

  // Loja ambígua (vários armazéns, nenhum ou mais do que um de venda): o backend
  // recusa a venda com erro explícito, por isso não se antecipa aqui um valor.
  return undefined;
}

/**
 * Quanto existe do produto **fora** do ponto de venda, em armazéns activos.
 *
 * ## Porquê
 *
 * O POS só vende do armazém de venda, e com razão. Mas dizer «ESGOTADO» a um operador
 * quando existem 1500 unidades no Armazém Reserva descreve mal a situação: o produto não
 * acabou, está no sítio errado. O operador ficava sem saber se devia recusar a venda ou
 * pedir uma transferência — e a listagem de Stock, que mostra o total da empresa,
 * parecia contradizer o POS.
 *
 * Os dois ecrãs sempre disseram a verdade sobre coisas diferentes. Isto dá ao POS a
 * segunda metade da informação, para que a diferença deixe de parecer um erro de dados.
 */
export function getStockNoutrosArmazens(product: Product): number {
  if (!product.stocks) return 0;

  return product.stocks
    .filter((s) => s.armazem?.isActive !== false)
    .filter((s) => s.armazem?.tipo?.toUpperCase() !== 'VENDA')
    .reduce((total, s) => total + s.currentQuantity, 0);
}

/** Resultado de uma alteração ao carrinho, para a UI poder informar o operador. */
export type CartResult =
  | { ok: true }
  | {
      ok: false;
      motivo: 'SEM_STOCK';
      disponivel: number;
      nome: string;
      /**
       * Quanto existe em armazéns que não são o ponto de venda.
       *
       * Permite à mensagem distinguir «acabou» de «está no armazém, falta transferir» —
       * duas situações com respostas diferentes, que antes se liam as duas como esgotado.
       */
      noutrosArmazens?: number;
    };

/**
 * A mensagem a mostrar ao operador quando o carrinho recusa a alteração.
 *
 * Numa função só porque estava escrita à mão em três sítios do POS, e as três tinham de
 * passar a distinguir «acabou» de «está no armazém».
 */
export function mensagemDeRecusa(r: Extract<CartResult, { ok: false }>): string {
  if (r.disponivel > 0) {
    return i18n.t('pos:recusa.apenas', { nome: r.nome, disponivel: r.disponivel });
  }

  if (r.noutrosArmazens && r.noutrosArmazens > 0) {
    // Diz onde está e o que fazer. «Esgotado» sozinho levava o operador a recusar uma
    // venda que podia fazer depois de uma transferência.
    return i18n.t('pos:recusa.so_em_armazem', { nome: r.nome, armazem: r.noutrosArmazens });
  }

  return i18n.t('pos:recusa.esgotado', { nome: r.nome });
}

interface POSState {
  // ── Carrinho ──────────────────────────────────────────────────────────────
  cartItems: CartItem[];
  addItem: (product: Product, quantity?: number) => CartResult;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => CartResult;
  updateLineDiscount: (productId: string, discount: number) => void;
  /** Esvazia a venda: concluída, abandonada, ou de quem saiu da conta. */
  clearCart: () => void;

  // ── Pagamento ─────────────────────────────────────────────────────────────
  // Está aqui, e não no ecrã, para voltar com a venda depois de recarregar: um carrinho
  // recuperado com o método em «Dinheiro» gravava uma venda em cartão como numerário, e o
  // fecho do caixa dava quebra.
  metodoPagamento: MetodoPagamento;
  setMetodoPagamento: (metodo: MetodoPagamento) => void;
  /**
   * Identifica esta venda no servidor desde a primeira cobrança: com a mesma chave, cobrar outra
   * vez devolve a venda já registada. Dura o que durar o carrinho — a venda seguinte com a chave
   * desta não se registava.
   */
  chaveDaVenda: string | null;
  /** O pedido de cobrança saiu, e não se sabe se a venda ficou registada. */
  cobrancaPorConfirmar: boolean;
  setCobrancaPorConfirmar: (porConfirmar: boolean) => void;
  /** Antes de cobrar: devolve a chave desta venda, a mesma em todas as tentativas. */
  iniciarCobranca: () => string;
  /** O que está no carrinho passa a ser outra venda, sem relação com a que já se cobrou. */
  esquecerCobranca: () => void;

  // ── Cliente Identificado (CRM) ────────────────────────────────────────â”€
  clienteIdentificado: Cliente | null;
  associarCliente: (cliente: Cliente | null) => void;

  // ── Desconto Global na Venda ──────────────────────────────────────────â”€
  descontoGlobal: number;
  setDescontoGlobal: (value: number) => void;

  // ── Pontos de fidelização a resgatar nesta venda ──────────────────────â”€
  // Separado do desconto manual: o valor em MT depende da regra da empresa
  // (quanto vale um ponto), por isso guarda-se a quantidade de pontos e só se
  // converte para MT na hora de mostrar o total. O resgate em si só acontece
  // depois da venda ser criada — ver handleCheckout no POSPage.
  pontosAResgatar: number;
  setPontosAResgatar: (pontos: number) => void;
  valorPontosAResgatar: number;
  setValorPontosAResgatar: (valor: number) => void;

  // ── Filtros do Catálogo ────────────────────────────────────────────────
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCategoryId: string | null;
  setSelectedCategory: (categoryId: string | null) => void;

  // ── Fiscalidade da empresa ─────────────────────────────────────────────
  // Se a empresa cobra IVA aos seus clientes (`Empresa.cobraIva`). Desligado, a taxa de
  // cada produto continua guardada mas deixa de se aplicar — é o que o servidor faz ao
  // processar a venda (`processar-venda.use-case.ts`), e o ecrã tem de mostrar o mesmo
  // total que vai ser cobrado.
  //
  // Começa a `true`, como o valor por omissão da coluna: enquanto a empresa não carrega,
  // mostra-se o caso comum, e não um total sem imposto que depois sobe.
  cobraIva: boolean;
  setCobraIva: (cobra: boolean) => void;

  // ── Computed ──────────────────────────────────────────────────────────â”€
  // Nota: usamos funções (não getters) para compatibilidade com Zustand devtools
  getSubtotal: () => number;
  getTotalDesconto: () => number;
  getTotalIva: () => number;
  getTotal: () => number;
}

const CHAVE_DA_VENDA = 'controlbusiness:venda';

/**
 * O `sessionStorage`, sem deixar passar os seus erros: cheio ou desligado, a venda deixa de
 * ficar guardada, mas o PDV continua a vender.
 */
const armazemDaAba: StateStorage = {
  getItem: (chave) => {
    try {
      return sessionStorage.getItem(chave);
    } catch {
      return null;
    }
  },
  setItem: (chave, valor) => {
    try {
      sessionStorage.setItem(chave, valor);
    } catch {
      // Uma cópia antiga seria pior do que nenhuma: voltava uma venda que já não é esta.
      armazemDaAba.removeItem(chave);
    }
  },
  removeItem: (chave) => {
    try {
      sessionStorage.removeItem(chave);
    } catch {
      // Sem `sessionStorage` não há cópia para apagar.
    }
  },
};

const SEM_COBRANCA = { chaveDaVenda: null, cobrancaPorConfirmar: false };

/** O que se guarda: a venda, e não os filtros da grelha. */
function vendaAGuardar(s: POSState): Partial<POSState> {
  return {
    cartItems: s.cartItems,
    clienteIdentificado: s.clienteIdentificado,
    descontoGlobal: s.descontoGlobal,
    pontosAResgatar: s.pontosAResgatar,
    valorPontosAResgatar: s.valorPontosAResgatar,
    metodoPagamento: s.metodoPagamento,
    // Com a venda, sempre: se voltasse sem a chave, cobrá-la outra vez registava-a de novo.
    chaveDaVenda: s.chaveDaVenda,
    cobrancaPorConfirmar: s.cobrancaPorConfirmar,
  };
}

/**
 * Se recarregar a página não perde a venda: não há nenhuma, ou a cópia guardada é igual.
 *
 * Compara em vez de confiar que gravou, porque é o que autoriza a página a recarregar sozinha
 * (`router/recarregarSozinho.ts`).
 */
export function vendaSobreviveARecarga(): boolean {
  const { cartItems, chaveDaVenda } = usePosStore.getState();
  if (cartItems.length === 0) return true;
  try {
    const guardada = JSON.parse(armazemDaAba.getItem(CHAVE_DA_VENDA) as string)?.state;
    return (
      JSON.stringify(guardada?.cartItems) === JSON.stringify(cartItems) &&
      guardada?.chaveDaVenda === chaveDaVenda
    );
  } catch {
    return false;
  }
}

/**
 * A venda em curso. Guarda-se na aba (`sessionStorage`) até ser concluída ou a pessoa sair da
 * conta (`useAuthStore`): vivia só em memória, e recarregar a página apagava-a.
 */
export const usePosStore = create<POSState>()(persist((set, get) => ({
  // ── Carrinho ──────────────────────────────────────────────────────────────

  cartItems: [],

  addItem: (product, quantity = 1) => {
    const disponivel = getStockDisponivel(product);
    const existing = get().cartItems.find(item => item.id === product.id);
    const totalPretendido = (existing?.cartQuantity ?? 0) + quantity;

    // Só bloqueia quando a disponibilidade é conhecida. O backend continua a ser a
    // autoridade — isto evita ao operador montar um carrinho que iria falhar.
    if (disponivel !== undefined && totalPretendido > disponivel) {
      return {
        ok: false,
        motivo: 'SEM_STOCK',
        disponivel,
        nome: product.nome,
        noutrosArmazens: getStockNoutrosArmazens(product),
      };
    }

    set((state) => {
      if (existing) {
        return {
          cartItems: state.cartItems.map(item =>
            item.id === product.id
              ? { ...item, cartQuantity: totalPretendido, stockDisponivel: disponivel }
              : item,
          ),
        };
      }
      return {
        cartItems: [
          ...state.cartItems,
          {
            id: product.id,
            nome: product.nome,
            imagemUrl: urlImagemProduto(product),
            precoVenda: product.precoVenda,
            precoAtacado: product.precoAtacado ?? null,
            quantidadeMinimaAtacado: product.quantidadeMinimaAtacado ?? null,
            taxaIva: product.taxaIva,
            cartQuantity: quantity,
            desconto: 0,
            stockDisponivel: disponivel,
          },
        ],
      };
    });

    return { ok: true };
  },

  removeItem: (productId) => {
    set((state) => {
      const cartItems = state.cartItems.filter(item => item.id !== productId);
      // Vazio, o que vier a seguir é outra venda.
      return cartItems.length > 0 ? { cartItems } : { cartItems, ...SEM_COBRANCA };
    });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return { ok: true };
    }

    const item = get().cartItems.find(i => i.id === productId);
    if (item?.stockDisponivel !== undefined && quantity > item.stockDisponivel) {
      return { ok: false, motivo: 'SEM_STOCK', disponivel: item.stockDisponivel, nome: item.nome };
    }

    set((state) => ({
      cartItems: state.cartItems.map(i =>
        i.id === productId ? { ...i, cartQuantity: quantity } : i,
      ),
    }));

    return { ok: true };
  },

  updateLineDiscount: (productId, discount) => {
    set((state) => ({
      cartItems: state.cartItems.map(item =>
        item.id === productId
          ? { ...item, desconto: Math.max(0, discount) }
          : item,
      ),
    }));
  },

  clearCart: () =>
    set({
      cartItems: [],
      clienteIdentificado: null,
      descontoGlobal: 0,
      pontosAResgatar: 0,
      valorPontosAResgatar: 0,
      metodoPagamento: 'NUMERARIO',
      ...SEM_COBRANCA,
    }),

  // ── Pagamento ─────────────────────────────────────────────────────────────

  metodoPagamento: 'NUMERARIO',
  setMetodoPagamento: (metodo) => set({ metodoPagamento: metodo }),
  ...SEM_COBRANCA,
  setCobrancaPorConfirmar: (porConfirmar) => set({ cobrancaPorConfirmar: porConfirmar }),
  iniciarCobranca: () => {
    const chaveDaVenda = get().chaveDaVenda ?? novoUuid();
    set({ chaveDaVenda, cobrancaPorConfirmar: true });
    return chaveDaVenda;
  },
  esquecerCobranca: () => set(SEM_COBRANCA),

  // ── Cliente Identificado ────────────────────────────────────────────────â”€

  clienteIdentificado: null,
  associarCliente: (cliente) =>
    // Trocar de cliente a meio da venda invalida qualquer resgate já
    // escolhido: os pontos eram de outra pessoa.
    set({ clienteIdentificado: cliente, pontosAResgatar: 0, valorPontosAResgatar: 0 }),

  // ── Desconto Global ──────────────────────────────────────────────────────

  descontoGlobal: 0,
  setDescontoGlobal: (value) => set({ descontoGlobal: Math.max(0, value) }),

  // ── Pontos a resgatar ──────────────────────────────────────────────────â”€

  pontosAResgatar: 0,
  setPontosAResgatar: (pontos) => set({ pontosAResgatar: Math.max(0, Math.floor(pontos)) }),
  valorPontosAResgatar: 0,
  setValorPontosAResgatar: (valor) => set({ valorPontosAResgatar: Math.max(0, valor) }),

  cobraIva: true,
  setCobraIva: (cobra) => set({ cobraIva: cobra }),

  // ── Filtros do Catálogo ──────────────────────────────────────────────────

  searchTerm: '',
  setSearchTerm: (term) => set({ searchTerm: term }),
  selectedCategoryId: null,
  setSelectedCategory: (categoryId) => set({ selectedCategoryId: categoryId }),

  // ── Computed ────────────────────────────────────────────────────────────â”€

  getSubtotal: () =>
    get().cartItems.reduce(
      (acc, item) => acc + precoUnitarioDoItem(item) * item.cartQuantity,
      0,
    ),

  getTotalDesconto: () =>
    get().cartItems.reduce((acc, item) => acc + item.desconto, 0) +
    get().descontoGlobal +
    get().valorPontosAResgatar,

  // `taxaIva ?? 0`: o campo é obrigatório no tipo e tem `@default(0)` no schema, mas
  // basta uma resposta sem ele — um produto antigo, um payload parcial — para o IVA dar
  // `NaN`, e o `NaN` contamina o total inteiro: o operador via «NaN MT» em vez do valor
  // a cobrar. Um IVA ausente vale zero; um total ilegível não vale nada.
  getTotalIva: () => {
    // A empresa pode não cobrar IVA: o servidor zera-o ao processar a venda, e um ecrã
    // que continuasse a somá-lo mostrava ao operador um total que não era o cobrado.
    if (!get().cobraIva) return 0;

    return get().cartItems.reduce(
      (acc, item) =>
        acc +
        (precoUnitarioDoItem(item) * item.cartQuantity - item.desconto) *
          ((item.taxaIva ?? 0) / 100),
      0,
    );
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const desconto = get().getTotalDesconto();
    const iva = get().getTotalIva();
    return subtotal - desconto + iva;
  },
}), {
  name: CHAVE_DA_VENDA,
  // Subir quando mudar a forma de `CartItem` ou do que se guarda: a página recarrega sozinha
  // depois de uma publicação, e o código novo lia uma venda escrita pelo antigo. Com outra
  // versão, a cópia é ignorada. Um campo novo com valor por omissão não precisa: numa cópia
  // antiga, fica com esse valor.
  version: 1,
  storage: createJSONStorage(() => armazemDaAba),
  partialize: vendaAGuardar,
}));
