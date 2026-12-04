import { beforeEach, describe, expect, it } from 'vitest';
import { useCarrinhoStore } from './useCarrinhoStore';
import type { ProdutoLoja } from '../api/catalogo.api';

/** Um produto de 100 MT sem IVA, que o cliente paga a 116 MT (IVA 16%). */
const produto = (extra: Partial<ProdutoLoja> = {}): ProdutoLoja =>
  ({
    id: 'p1',
    nome: 'Arroz',
    precoVenda: 100,
    precoComIva: 116,
    precoOriginal: null,
    precoOriginalComIva: null,
    taxaIva: 16,
    unidadeMedida: 'un',
    imagemUrl: null,
    quantidadeDisponivel: 50,
    ...extra,
  }) as ProdutoLoja;

beforeEach(() => {
  useCarrinhoStore.getState().limpar();
});

describe('carrinho do Compra Fácil — o que se soma é o que o cliente paga', () => {
  it('🔴 soma o preço COM IVA (116), e não o preço sem IVA (100)', () => {
    useCarrinhoStore.getState().adicionar('loja-1', produto(), 2);

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(232);
  });

  it('guarda no item o preço com IVA', () => {
    useCarrinhoStore.getState().adicionar('loja-1', produto());

    expect(useCarrinhoStore.getState().itens[0].precoComIva).toBe(116);
  });

  it('com promoção soma o preço promocional com IVA: (100 − 10%) + 16% = 104,40', () => {
    useCarrinhoStore.getState().adicionar('loja-1', produto({ precoVenda: 90, precoComIva: 104.4 }));

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(104.4);
  });

  it('um produto sem IVA soma o seu preço', () => {
    useCarrinhoStore.getState().adicionar('loja-1', produto({ precoVenda: 80, precoComIva: 80, taxaIva: 0 }), 3);

    expect(useCarrinhoStore.getState().getSubtotal()).toBe(240);
  });

  it('o carrinho vazio soma zero', () => {
    expect(useCarrinhoStore.getState().getSubtotal()).toBe(0);
  });
});

describe('carrinho do Compra Fácil — preço de atacado', () => {
  // Atacado 80 (92,80 com IVA) a partir de 12 — a mesma conta que `CriarPedidoUseCase` faz.
  const comAtacado = (extra: Partial<ProdutoLoja> = {}) =>
    produto({ precoAtacado: 80, precoAtacadoComIva: 92.8, quantidadeMinimaAtacado: 12, ...extra });

  it('a partir da quantidade mínima, soma o atacado com IVA', () => {
    useCarrinhoStore.getState().adicionar('loja-1', comAtacado(), 12);

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(12 * 92.8);
  });

  it('abaixo do mínimo, soma o preço normal', () => {
    useCarrinhoStore.getState().adicionar('loja-1', comAtacado(), 11);

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(11 * 116);
  });

  it('passa a atacado quando a quantidade sobe até ao mínimo', () => {
    useCarrinhoStore.getState().adicionar('loja-1', comAtacado(), 1);
    useCarrinhoStore.getState().actualizarQuantidade('p1', 12);

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(12 * 92.8);
  });

  it('com uma promoção mais barata do que o atacado, vale a promoção', () => {
    useCarrinhoStore
      .getState()
      .adicionar('loja-1', comAtacado({ precoVenda: 70, precoComIva: 81.2 }), 12);

    expect(useCarrinhoStore.getState().getSubtotal()).toBeCloseTo(12 * 81.2);
  });
});
