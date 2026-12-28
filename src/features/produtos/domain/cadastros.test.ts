import { describe, expect, it } from 'vitest';
import { diaDeMaputo } from '@/shared/utils/diaMaputo';
import {
  filtroDaEscolha,
  filtroDeCadastros,
  LIMITE_DE_ESCOLHA,
  quantidadeTotal,
  type EscolhaDeCadastros,
} from './cadastros';

const HOJE = '2026-12-28';
const escolha = (extra: Partial<EscolhaDeCadastros> = {}): EscolhaDeCadastros => ({
  modo: 'hoje',
  de: '',
  ate: '',
  categoriaId: '',
  armazemId: '',
  ...extra,
});

describe('filtroDeCadastros', () => {
  it('«hoje» é o próprio dia nas duas pontas', () => {
    expect(filtroDeCadastros(escolha(), HOJE)).toEqual({
      filtro: { registadoDe: HOJE, registadoAte: HOJE },
    });
  });

  it('combina o período com a categoria e o armazém', () => {
    expect(
      filtroDeCadastros(
        escolha({
          modo: 'intervalo',
          de: '2026-10-20',
          ate: '2026-11-20',
          categoriaId: 'lcd',
          armazemId: 'a1',
        }),
        HOJE,
      ),
    ).toEqual({
      filtro: {
        registadoDe: '2026-10-20',
        registadoAte: '2026-11-20',
        categoryId: 'lcd',
        armazemId: 'a1',
      },
    });
  });

  it('aceita a mesma data nas duas pontas', () => {
    expect(
      filtroDeCadastros(escolha({ modo: 'intervalo', de: '2026-10-20', ate: '2026-10-20' }), HOJE),
    ).toEqual({ filtro: { registadoDe: '2026-10-20', registadoAte: '2026-10-20' } });
  });

  it('diz o que falta num intervalo incompleto ou ao contrário', () => {
    expect(filtroDeCadastros(escolha({ modo: 'intervalo', de: '2026-10-20' }), HOJE)).toEqual({
      falta: 'datas',
    });
    expect(
      filtroDeCadastros(escolha({ modo: 'intervalo', de: '2026-11-20', ate: '2026-10-20' }), HOJE),
    ).toEqual({ falta: 'ordem' });
  });

  it('sem datas exige uma categoria — o armazém sozinho seria o inventário inteiro', () => {
    expect(filtroDeCadastros(escolha({ modo: 'qualquer', armazemId: 'a1' }), HOJE)).toEqual({
      falta: 'categoria',
    });
    expect(filtroDeCadastros(escolha({ modo: 'qualquer', categoriaId: 'lcd' }), HOJE)).toEqual({
      filtro: { categoryId: 'lcd' },
    });
  });
});

describe('filtroDaEscolha', () => {
  const ids = ['a', 'b', 'c', 'd'];

  it('tudo marcado não acrescenta filtro', () => {
    expect(filtroDaEscolha(ids, new Set())).toEqual({});
    expect(filtroDaEscolha(ids, new Set(['de-outra-lista']))).toEqual({});
  });

  it('manda o lado mais curto', () => {
    expect(filtroDaEscolha(ids, new Set(['b']))).toEqual({ excluir: ['b'] });
    expect(filtroDaEscolha(ids, new Set(['a', 'b', 'c']))).toEqual({ ids: ['d'] });
  });

  it('na lista maior possível, nunca manda mais de 100 ids', () => {
    const muitos = Array.from({ length: LIMITE_DE_ESCOLHA }, (_, i) => String(i));
    for (const n of [1, 99, 100, 101, 199]) {
      const f = filtroDaEscolha(muitos, new Set(muitos.slice(0, n)));
      expect((f.ids ?? f.excluir)!.length).toBeLessThanOrEqual(100);
    }
  });
});

describe('diaDeMaputo', () => {
  it('o fim do dia ainda é hoje, e a madrugada já não é ontem', () => {
    expect(diaDeMaputo(new Date('2026-10-20T23:59:00+02:00'))).toBe('2026-10-20');
    expect(diaDeMaputo(new Date('2026-10-21T00:30:00+02:00'))).toBe('2026-10-21');
  });
});

describe('quantidadeTotal', () => {
  it('soma os armazéns, e sem stock é zero', () => {
    expect(quantidadeTotal([{ currentQuantity: 12 }, { currentQuantity: 3 }])).toBe(15);
    expect(quantidadeTotal(undefined)).toBe(0);
  });
});
