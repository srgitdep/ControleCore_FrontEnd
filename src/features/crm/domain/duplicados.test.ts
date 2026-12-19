import { describe, expect, it } from 'vitest';
import { duplicadosDoErro } from './duplicados';

const erro = (status: number, data: unknown) => ({ response: { status, data } });

describe('duplicadosDoErro', () => {
  it('lê a lista do 409 de possível duplicado', () => {
    const duplicados = [
      { id: 'c1', nome: 'Ana', telefone: '*** *** 567', email: null, nuit: null, coincide: ['TELEFONE'] },
    ];
    expect(
      duplicadosDoErro(erro(409, { codigo: 'crm.cliente.possivel_duplicado', duplicados })),
    ).toEqual(duplicados);
  });

  it('ignora outros erros, mesmo outros 409', () => {
    expect(duplicadosDoErro(erro(409, { codigo: 'crm.conflito_versao' }))).toBeNull();
    expect(duplicadosDoErro(erro(400, { codigo: 'crm.cliente.possivel_duplicado' }))).toBeNull();
    expect(duplicadosDoErro(new Error('rede'))).toBeNull();
  });
});
