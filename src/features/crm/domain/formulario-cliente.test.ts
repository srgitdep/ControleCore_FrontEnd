import { describe, expect, it } from 'vitest';
import {
  formularioDoCliente,
  juntarEtiqueta,
  payloadDoFormulario,
  problemasDoFormulario,
  temDadosComerciais,
  type ClienteEditavel,
} from './formulario-cliente';

const cliente: ClienteEditavel = {
  id: 'c-1',
  versao: 3,
  nome: 'Ana Matsinhe',
  telefone: '84 123 4567',
  email: null,
  nuit: null,
  zona: 'Polana',
  etiquetas: ['VIP'],
  lojaOrigem: { id: 'loja-1', nome: 'Baixa' },
  responsavel: null,
};

describe('formularioDoCliente', () => {
  it('um cliente novo começa vazio', () => {
    const form = formularioDoCliente();
    expect(form.nome).toBe('');
    expect(form.etiquetas).toEqual([]);
    expect(temDadosComerciais(form)).toBe(false);
  });

  it('a loja vem do objecto da ficha ou do id da lista', () => {
    expect(formularioDoCliente(cliente).lojaOrigemId).toBe('loja-1');
    expect(
      formularioDoCliente({ ...cliente, lojaOrigem: undefined, lojaOrigemId: 'loja-2' })
        .lojaOrigemId,
    ).toBe('loja-2');
  });

  it('com dados comerciais ou NUIT, a secção «Mais dados» abre-se', () => {
    expect(temDadosComerciais(formularioDoCliente(cliente))).toBe(true);
    expect(temDadosComerciais({ ...formularioDoCliente(), nuit: '400123456' })).toBe(true);
  });
});

describe('problemasDoFormulario', () => {
  const vazio = formularioDoCliente();

  it('aceita nome e telefone válido sem exigir e-mail nem NUIT', () => {
    expect(
      problemasDoFormulario({ ...vazio, nome: 'Ana', telefone: '84 123 4567' }),
    ).toEqual({});
  });

  it('exige nome e telefone obrigatórios', () => {
    expect(problemasDoFormulario({ ...vazio, nome: '  ' })).toEqual({
      nome: 'nome_obrigatorio',
      telefone: 'telefone_obrigatorio',
    });
    expect(problemasDoFormulario({ ...vazio, nome: 'Ana' })).toEqual({
      telefone: 'telefone_obrigatorio',
    });
    expect(problemasDoFormulario({ ...vazio, telefone: '84 123 4567' })).toEqual({
      nome: 'nome_obrigatorio',
    });
  });

  it('um telefone novo inválido é recusado', () => {
    expect(problemasDoFormulario({ ...vazio, nome: 'Ana', telefone: '123' })).toEqual({
      telefone: 'telefone_invalido',
    });
  });

  it('um telefone antigo que não mudou não se volta a julgar', () => {
    expect(problemasDoFormulario({ ...vazio, nome: 'Ana', telefone: '123' }, '123')).toEqual({});
  });
});

describe('juntarEtiqueta', () => {
  it('junta limpa e sem repetir', () => {
    expect(juntarEtiqueta(['VIP'], '  Revenda   Norte ')).toEqual(['VIP', 'Revenda Norte']);
    expect(juntarEtiqueta(['VIP'], 'vip')).toEqual(['VIP']);
    expect(juntarEtiqueta(['VIP'], '   ')).toEqual(['VIP']);
  });
});

describe('payloadDoFormulario', () => {
  it('ao criar, só envia o que foi preenchido', () => {
    const form = { ...formularioDoCliente(), nome: ' Ana ', telefone: ' 84 123 4567 ', pais: 'mz' };
    expect(payloadDoFormulario(form)).toEqual({ nome: 'Ana', telefone: '84 123 4567', pais: 'MZ' });
  });

  it('ao editar, envia tudo, com null no que ficou vazio, e a versão lida', () => {
    const form = { ...formularioDoCliente(cliente), zona: '' };
    const payload = payloadDoFormulario(form, 3);
    expect(payload).toMatchObject({
      nome: 'Ana Matsinhe',
      zona: null,
      email: null,
      lojaOrigemId: 'loja-1',
      responsavelId: null,
      etiquetas: ['VIP'],
      versao: 3,
    });
  });
});
