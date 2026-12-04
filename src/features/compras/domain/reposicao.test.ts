import { describe, expect, it } from 'vitest';
import type { SugestaoCompra } from '../api/purchases.api';
import { linhaDaSugestao } from './reposicao';

function sugestao(over: Partial<SugestaoCompra> = {}): SugestaoCompra {
  return {
    produtoId: 'p1',
    nome: 'Arroz 5kg',
    stockActual: 0,
    stockMinimo: 10,
    mediaDiaria: 2,
    diasRestantes: 0,
    quantidadeSugerida: 24,
    valorEstimado: 2400,
    motivo: 'RUPTURA',
    urgencia: 'CRITICA',
    fornecedorSugerido: null,
    ...over,
  };
}

describe('linhaDaSugestao', () => {
  it('usa a quantidade sugerida e o custo do fornecedor sugerido', () => {
    const linha = linhaDaSugestao(
      sugestao({ fornecedorSugerido: { id: 'f1', nome: 'Tropigalia', custoCompra: 95 } }),
    );

    expect(linha).toEqual({ produtoId: 'p1', nome: 'Arroz 5kg', quantidade: 24, custoUnitario: 95 });
  });

  it('sem fornecedor sugerido, deduz o custo unitário do valor estimado', () => {
    expect(linhaDaSugestao(sugestao()).custoUnitario).toBe(100);
  });

  it('nunca propõe quantidade zero — a linha seria recusada ao gravar', () => {
    const linha = linhaDaSugestao(sugestao({ quantidadeSugerida: 0, valorEstimado: 0 }));

    expect(linha.quantidade).toBe(1);
    expect(linha.custoUnitario).toBe(0);
  });
});
