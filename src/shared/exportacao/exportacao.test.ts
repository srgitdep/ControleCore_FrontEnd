import { describe, expect, it } from 'vitest';
import { limparFiltros, nomeDoFicheiro } from './exportacao.api';
import { ligacaoWhatsApp } from './partilha';

describe('limparFiltros', () => {
  it('não manda filtros vazios', () => {
    expect(
      limparFiltros({ lojaId: '', search: '  ', armazemId: undefined, estado: null, grupoId: 'g1' }),
    ).toEqual({ grupoId: 'g1' });
  });

  it('junta listas por vírgula, e uma lista vazia não é filtro', () => {
    expect(limparFiltros({ estado: ['PENDENTE', 'APROVADA'], recomendacao: [] })).toEqual({
      estado: 'PENDENTE,APROVADA',
    });
  });

  it('escreve números e booleanos como texto', () => {
    expect(limparFiltros({ janelaDias: 90, paraContagem: true, inactivos: false })).toEqual({
      janelaDias: '90',
      paraContagem: 'true',
      inactivos: 'false',
    });
  });

  it('sem filtros, nada', () => {
    expect(limparFiltros()).toEqual({});
  });
});

describe('nomeDoFicheiro', () => {
  it('lê o nome do Content-Disposition', () => {
    expect(nomeDoFicheiro('attachment; filename="stock-2026-12-18.pdf"', 'x.pdf')).toBe(
      'stock-2026-12-18.pdf',
    );
  });

  it('prefere o nome codificado (acentos, mandarim)', () => {
    expect(
      nomeDoFicheiro(
        "attachment; filename=\"stock.pdf\"; filename*=UTF-8''stock-loja-%C3%A9vora.pdf",
        'x.pdf',
      ),
    ).toBe('stock-loja-évora.pdf');
  });

  it('sem cabeçalho (o browser esconde-o fora da mesma origem), usa a alternativa', () => {
    expect(nomeDoFicheiro(undefined, 'produtos.xlsx')).toBe('produtos.xlsx');
    expect(nomeDoFicheiro('attachment', 'produtos.xlsx')).toBe('produtos.xlsx');
  });
});

describe('ligacaoWhatsApp', () => {
  it('abre uma conversa nova com o texto codificado', () => {
    expect(ligacaoWhatsApp('Lista «Stock» & mais')).toBe(
      'https://wa.me/?text=Lista%20%C2%ABStock%C2%BB%20%26%20mais',
    );
  });
});
