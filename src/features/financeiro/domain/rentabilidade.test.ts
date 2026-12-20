import { describe, expect, it } from 'vitest';
import { CATEGORIAS_DESPESA, CATEGORIAS_POR_GRUPO, GRUPOS_DESPESA } from '../api/despesasLoja.api';
import {
  categoriasDoGrupo,
  colunasDeCusto,
  intervaloDaVista,
  largurasRelativas,
} from './rentabilidade';

describe('intervalo da vista', () => {
  it('o mês sozinho', () => {
    expect(intervaloDaVista('2026-07', 'mes')).toEqual({ de: '2026-07', ate: '2026-07' });
  });

  it('o acumulado do ano vai de Janeiro até ao mês', () => {
    expect(intervaloDaVista('2026-07', 'ano')).toEqual({ de: '2026-01', ate: '2026-07' });
    expect(intervaloDaVista('2026-01', 'ano')).toEqual({ de: '2026-01', ate: '2026-01' });
  });
});

describe('colunas de custo', () => {
  it('separa pessoal e ocupação e junta o resto', () => {
    expect(
      colunasDeCusto([
        { grupo: 'PESSOAL', total: 1000, pesoNasVendas: 10 },
        { grupo: 'OCUPACAO', total: 500, pesoNasVendas: 5 },
        { grupo: 'FUNCIONAMENTO', total: 200.1, pesoNasVendas: 2 },
        { grupo: 'PERDAS', total: 0.2, pesoNasVendas: 0 },
      ]),
    ).toEqual({ pessoal: 1000, ocupacao: 500, outros: 200.3 });
  });

  it('sem custos, tudo a zero', () => {
    expect(colunasDeCusto([])).toEqual({ pessoal: 0, ocupacao: 0, outros: 0 });
  });
});

describe('larguras relativas das barras', () => {
  it('a maior ocupa a barra inteira', () => {
    expect(largurasRelativas([{ total: 50 }, { total: 200 }, { total: 100 }])).toEqual([
      25, 100, 50,
    ]);
  });

  it('sem valores, nenhuma barra', () => {
    expect(largurasRelativas([{ total: 0 }])).toEqual([0]);
    expect(largurasRelativas([])).toEqual([]);
  });
});

describe('categorias', () => {
  it('as 27 do backend, cada uma num só grupo', () => {
    expect(CATEGORIAS_DESPESA).toHaveLength(27);
    expect(new Set(CATEGORIAS_DESPESA).size).toBe(27);
    expect(GRUPOS_DESPESA).toEqual([
      'PESSOAL',
      'OCUPACAO',
      'FUNCIONAMENTO',
      'COMERCIAL',
      'ADMINISTRACAO',
      'PERDAS',
      'OUTRAS',
    ]);
    expect(CATEGORIAS_POR_GRUPO.PESSOAL).toContain('SALARIOS');
    expect(CATEGORIAS_POR_GRUPO.OCUPACAO).toContain('GERADOR_COMBUSTIVEL');
  });

  it('as de um grupo, da maior para a menor', () => {
    const linhas = [
      { categoria: 'RENDA', grupo: 'OCUPACAO', origem: 'LANCAMENTOS', total: 100 },
      { categoria: 'SALARIOS', grupo: 'PESSOAL', origem: 'RH', total: 900 },
      { categoria: 'ENERGIA', grupo: 'OCUPACAO', origem: 'LANCAMENTOS', total: 300 },
    ] as const;
    expect(categoriasDoGrupo([...linhas], 'OCUPACAO').map((l) => l.categoria)).toEqual([
      'ENERGIA',
      'RENDA',
    ]);
  });
});
