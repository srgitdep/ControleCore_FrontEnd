import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '@/features/produtos';

// A store é importada de novo em cada teste; com os catálogos das línguas, demorava segundos.
vi.mock('@/i18n', () => ({ default: { t: (chave: string) => chave } }));

const PRODUTO = { id: 'p1', nome: 'Arroz 5kg', precoVenda: 100, taxaIva: 0 } as Product;

/** O `sessionStorage` de uma aba: sobrevive a recarregar a página. */
function abaNova(limite = Infinity) {
  const dados = new Map<string, string>();
  return {
    getItem: (k: string) => dados.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (v.length > limite) throw new DOMException('cheio', 'QuotaExceededError');
      dados.set(k, v);
    },
    removeItem: (k: string) => void dados.delete(k),
  };
}

type Pos = ReturnType<Awaited<ReturnType<typeof recarregar>>['usePosStore']['getState']>;

/** Recarregar a página: os módulos voltam a correr, a aba é a mesma. */
async function recarregar() {
  vi.resetModules();
  return import('./posStore');
}

describe('a venda por terminar sobrevive a recarregar a página', () => {
  beforeEach(() => vi.stubGlobal('sessionStorage', abaNova()));
  afterEach(() => vi.unstubAllGlobals());

  it('o carrinho, o cliente, os descontos e o método de pagamento voltam', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO, 3);
    antes.getState().associarCliente({ id: 'c1', nome: 'Ana' } as never);
    antes.getState().setDescontoGlobal(20);
    antes.getState().setMetodoPagamento('CARTAO');

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.cartItems).toMatchObject([{ id: 'p1', cartQuantity: 3 }]);
    expect(depois.clienteIdentificado?.id).toBe('c1');
    // Voltar a «Dinheiro» contava uma venda em cartão como dinheiro na gaveta.
    expect(depois.metodoPagamento).toBe('CARTAO');
    expect(depois.getTotal()).toBe(280);
  });

  it('uma venda concluída não volta', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO);
    antes.getState().setMetodoPagamento('MPESA');
    antes.getState().clearCart();

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.cartItems).toEqual([]);
    expect(depois.metodoPagamento).toBe('NUMERARIO');
  });

  // O servidor pode já a ter registado. É a chave que impede uma segunda venda.
  it('uma venda a ser cobrada volta com a mesma chave, e por confirmar', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO);
    const chave = antes.getState().iniciarCobranca();

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.cartItems).toHaveLength(1);
    expect(depois.cobrancaPorConfirmar).toBe(true);
    expect(depois.iniciarCobranca()).toBe(chave);
  });

  it('uma venda guardada pela versão anterior, sem chave, continua a voltar', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO);
    const guardada = JSON.parse(sessionStorage.getItem('controlbusiness:venda')!);
    delete guardada.state.chaveDaVenda;
    delete guardada.state.cobrancaPorConfirmar;
    sessionStorage.setItem('controlbusiness:venda', JSON.stringify(guardada));

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.cartItems).toHaveLength(1);
    expect(depois.chaveDaVenda).toBeNull();
    expect(depois.cobrancaPorConfirmar).toBe(false);
  });

  it('a pesquisa e a categoria não se guardam', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().setSearchTerm('arroz');
    antes.getState().setSelectedCategory('cat-1');

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.searchTerm).toBe('');
    expect(depois.selectedCategoryId).toBeNull();
  });
});

describe('a chave da venda', () => {
  beforeEach(() => vi.stubGlobal('sessionStorage', abaNova()));
  afterEach(() => vi.unstubAllGlobals());

  it('é a mesma em todas as tentativas, mesmo que o carrinho mude', async () => {
    const { usePosStore } = await recarregar();
    usePosStore.getState().addItem(PRODUTO);
    const chave = usePosStore.getState().iniciarCobranca();
    usePosStore.getState().setCobrancaPorConfirmar(false);
    usePosStore.getState().updateQuantity('p1', 4);

    // O servidor é que diz que mudou; uma chave nova escondia-lhe a venda já registada.
    expect(usePosStore.getState().iniciarCobranca()).toBe(chave);
  });

  // Com a chave da anterior, a venda do cliente seguinte dava-se por já registada.
  it.each([
    ['concluída', (s: Pos) => s.clearCart()],
    ['tirado o último artigo', (s: Pos) => s.removeItem('p1')],
    ['posta a zero a última quantidade', (s: Pos) => s.updateQuantity('p1', 0)],
    ['cobrada como venda nova', (s: Pos) => s.esquecerCobranca()],
  ])('%s, a seguinte tem outra', async (_caso, acabar) => {
    const { usePosStore } = await recarregar();
    usePosStore.getState().addItem(PRODUTO);
    const chave = usePosStore.getState().iniciarCobranca();
    acabar(usePosStore.getState());

    expect(usePosStore.getState().cobrancaPorConfirmar).toBe(false);
    usePosStore.getState().addItem(PRODUTO);
    expect(usePosStore.getState().iniciarCobranca()).not.toBe(chave);
  });

  it('tirar um de vários artigos não a muda', async () => {
    const { usePosStore } = await recarregar();
    usePosStore.getState().addItem(PRODUTO);
    usePosStore.getState().addItem({ ...PRODUTO, id: 'p2' });
    const chave = usePosStore.getState().iniciarCobranca();
    usePosStore.getState().removeItem('p2');

    expect(usePosStore.getState().iniciarCobranca()).toBe(chave);
  });
});

describe('vendaSobreviveARecarga', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sem venda, ou com ela guardada, sim', async () => {
    vi.stubGlobal('sessionStorage', abaNova());
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    expect(vendaSobreviveARecarga()).toBe(true);
    usePosStore.getState().addItem(PRODUTO);
    expect(vendaSobreviveARecarga()).toBe(true);
  });

  it('a ser cobrada, também: volta com a chave', async () => {
    vi.stubGlobal('sessionStorage', abaNova());
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    usePosStore.getState().addItem(PRODUTO);
    usePosStore.getState().iniciarCobranca();
    expect(vendaSobreviveARecarga()).toBe(true);
  });

  it('se o browser não a conseguiu guardar, não — e o PDV continua a funcionar', async () => {
    vi.stubGlobal('sessionStorage', abaNova(10));
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    expect(usePosStore.getState().addItem(PRODUTO)).toEqual({ ok: true });
    expect(usePosStore.getState().cartItems).toHaveLength(1);
    expect(vendaSobreviveARecarga()).toBe(false);
  });
});
