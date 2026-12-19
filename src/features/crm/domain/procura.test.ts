import { describe, expect, it } from 'vitest';
import {
  eClienteJaAssociado,
  eConflitoDeVersao,
  formatQuantidade,
  formatQuantidades,
  limparParamsProcura,
  periodoInvalido,
  precisaDeCausaParaPerdido,
  resumoDoEventoDeProcura,
} from './procura';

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

describe('formatQuantidades', () => {
  it('mantém as unidades separadas e devolve traço quando vazio', () => {
    expect(formatQuantidades([], 'en')).toBe('—');
    expect(
      formatQuantidades(
        [
          { unidade: 'UN', quantidade: 5 },
          { unidade: 'KG', quantidade: 2.5 },
        ],
        'pt-PT',
      ),
    ).toBe('5 UN · 2,5 KG');
  });
});

describe('limparParamsProcura', () => {
  it('remove vazios e apara espaços para respeitar o ValidationPipe', () => {
    expect(
      limparParamsProcura({
        lojaId: '  loja-1  ',
        estado: '',
        causaId: '   ',
        canal: undefined,
        page: 2,
      }),
    ).toEqual({ lojaId: 'loja-1', page: 2 });
  });
});

describe('periodoInvalido', () => {
  it('recusa data final anterior à inicial e aceita intervalos abertos', () => {
    expect(periodoInvalido('', '')).toBe(false);
    expect(periodoInvalido('2026-12-01', '')).toBe(false);
    expect(periodoInvalido('', '2026-12-10')).toBe(false);
    expect(periodoInvalido('2026-12-10', '2026-12-10')).toBe(false);
    expect(periodoInvalido('2026-12-11', '2026-12-10')).toBe(true);
  });
});

describe('precisaDeCausaParaPerdido', () => {
  it('exige causa só quando vai para perdido e não há nenhuma', () => {
    expect(precisaDeCausaParaPerdido('PERDIDO', null, '')).toBe(true);
    expect(precisaDeCausaParaPerdido('PERDIDO', 'c-1', '')).toBe(false);
    expect(precisaDeCausaParaPerdido('PERDIDO', null, 'c-2')).toBe(false);
    expect(precisaDeCausaParaPerdido('RECUPERADO', null, '')).toBe(false);
  });
});

describe('erros 409 da procura', () => {
  it('distingue conflito de versão de cliente já associado', () => {
    const versao = { response: { status: 409, data: { codigo: 'crm.conflito_versao' } } };
    const cliente = {
      response: { status: 409, data: { codigo: 'crm.procura.cliente_ja_associado' } },
    };
    expect(eConflitoDeVersao(versao)).toBe(true);
    expect(eConflitoDeVersao(cliente)).toBe(false);
    expect(eClienteJaAssociado(cliente)).toBe(true);
    expect(eClienteJaAssociado(versao)).toBe(false);
    expect(eConflitoDeVersao(new Error('rede'))).toBe(false);
  });
});
