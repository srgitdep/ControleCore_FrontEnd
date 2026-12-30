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

  // O servidor pode já a ter registado: se voltasse, cobrava-se duas vezes.
  it('uma venda a ser cobrada não volta', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO);
    antes.getState().setACobrar(true);

    expect((await recarregar()).usePosStore.getState().cartItems).toEqual([]);
  });

  it('se o servidor recusar a cobrança, volta a ficar guardada', async () => {
    const antes = (await recarregar()).usePosStore;
    antes.getState().addItem(PRODUTO);
    antes.getState().setACobrar(true);
    antes.getState().setACobrar(false);

    const depois = (await recarregar()).usePosStore.getState();
    expect(depois.cartItems).toHaveLength(1);
    expect(depois.aCobrar).toBe(false);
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

describe('vendaSobreviveARecarga', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sem venda, ou com ela guardada, sim', async () => {
    vi.stubGlobal('sessionStorage', abaNova());
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    expect(vendaSobreviveARecarga()).toBe(true);
    usePosStore.getState().addItem(PRODUTO);
    expect(vendaSobreviveARecarga()).toBe(true);
  });

  it('a ser cobrada, não', async () => {
    vi.stubGlobal('sessionStorage', abaNova());
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    usePosStore.getState().addItem(PRODUTO);
    usePosStore.getState().setACobrar(true);
    expect(vendaSobreviveARecarga()).toBe(false);
  });

  it('se o browser não a conseguiu guardar, não — e o PDV continua a funcionar', async () => {
    vi.stubGlobal('sessionStorage', abaNova(10));
    const { usePosStore, vendaSobreviveARecarga } = await recarregar();
    expect(usePosStore.getState().addItem(PRODUTO)).toEqual({ ok: true });
    expect(usePosStore.getState().cartItems).toHaveLength(1);
    expect(vendaSobreviveARecarga()).toBe(false);
  });
});
