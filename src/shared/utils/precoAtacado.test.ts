import { describe, expect, it } from 'vitest';
import { aplicaAtacado, precoDaLinha } from './precoAtacado';

// Os mesmos casos de `src/shared/preco-atacado.spec.ts` no backend: se divergirem, o carrinho
// mostra um total e o checkout cobra outro.
const ATACADO = { precoAtacado: 80, quantidadeMinimaAtacado: 12 };

describe('precoDaLinha', () => {
  it('abaixo do mínimo, é o preço base', () => {
    expect(precoDaLinha(100, ATACADO, 11)).toBe(100);
  });

  it('a partir do mínimo (inclusive), é o preço de atacado', () => {
    expect(precoDaLinha(100, ATACADO, 12)).toBe(80);
    expect(precoDaLinha(100, ATACADO, 50)).toBe(80);
  });

  it('com uma promoção mais barata do que o atacado, vale a promoção', () => {
    expect(precoDaLinha(70, ATACADO, 12)).toBe(70);
  });

  it('sem atacado definido, é sempre o preço base', () => {
    expect(precoDaLinha(100, { precoAtacado: null, quantidadeMinimaAtacado: null }, 1000)).toBe(100);
    expect(precoDaLinha(100, {}, 1000)).toBe(100);
  });

  it('funciona com quantidades decimais (pesáveis ao KG)', () => {
    const kg = { precoAtacado: 150, quantidadeMinimaAtacado: 10 };
    expect(precoDaLinha(180, kg, 9.99)).toBe(180);
    expect(precoDaLinha(180, kg, 10)).toBe(150);
  });
});

describe('aplicaAtacado', () => {
  it('só quando há preço, mínimo, e a quantidade chega lá', () => {
    expect(aplicaAtacado(ATACADO, 12)).toBe(true);
    expect(aplicaAtacado(ATACADO, 11)).toBe(false);
    expect(aplicaAtacado({ precoAtacado: 80 }, 100)).toBe(false);
  });
});
