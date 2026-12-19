import { describe, expect, it } from 'vitest';
import { formatQuantidade, resumoDoEventoDeProcura } from './procura';

describe('resumoDoEventoDeProcura', () => {
  it('lê o artigo, a quantidade, a loja e a causa', () => {
    expect(
      resumoDoEventoDeProcura({
        pedidoId: 'p-1',
        nomeProduto: 'Omo 1kg',
        quantidade: 2,
        unidade: 'UN',
        lojaNome: 'Loja Centro',
        causaCodigo: 'sem_stock',
        causaNome: null,
      }),
    ).toEqual({
      nomeProduto: 'Omo 1kg',
      quantidade: 2,
      unidade: 'UN',
      lojaNome: 'Loja Centro',
      causa: { codigo: 'sem_stock', nome: null },
    });
  });

  it('sem causa, a causa fica nula', () => {
    expect(resumoDoEventoDeProcura({ nomeProduto: 'Omo', causaCodigo: null })?.causa).toBeNull();
  });

  it('não reconhece dados sem o artigo', () => {
    expect(resumoDoEventoDeProcura(null)).toBeNull();
    expect(resumoDoEventoDeProcura({ quantidade: 2 })).toBeNull();
    expect(resumoDoEventoDeProcura({ nomeProduto: '  ' })).toBeNull();
  });

  it('ignora uma quantidade que não é número', () => {
    expect(resumoDoEventoDeProcura({ nomeProduto: 'Omo', quantidade: '2' })?.quantidade).toBeNull();
  });
});

describe('formatQuantidade', () => {
  it('mostra inteiros sem casas e decimais até três', () => {
    expect(formatQuantidade(2, 'en')).toBe('2');
    expect(formatQuantidade(1.5, 'pt-PT')).toBe('1,5');
    expect(formatQuantidade(0.12345, 'en')).toBe('0.123');
  });
});
