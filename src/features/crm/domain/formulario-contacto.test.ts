import { describe, expect, it } from 'vitest';
import type { ClienteContacto } from '../api/clientes.api';
import {
  alternarPapel,
  eCampoDoContacto,
  formularioDoContacto,
  payloadDoContacto,
  problemaDoContacto,
} from './formulario-contacto';

const contacto: ClienteContacto = {
  id: 'ct-1',
  clienteId: 'c-1',
  nome: 'Rui Matsinhe',
  cargo: 'Comprador',
  papeis: ['SOLICITA'],
  telefone: '84 123 4567',
  email: null,
  canalPreferido: 'WHATSAPP',
  horarioPreferido: null,
  idioma: 'pt',
  activo: true,
  createdAt: '2026-12-19T10:00:00.000Z',
  updatedAt: '2026-12-19T10:00:00.000Z',
};

describe('formularioDoContacto', () => {
  it('um contacto novo começa vazio', () => {
    const form = formularioDoContacto();
    expect(form.nome).toBe('');
    expect(form.papeis).toEqual([]);
    expect(form.canalPreferido).toBe('');
  });

  it('um contacto existente traz os valores, com vazio em vez de null', () => {
    const form = formularioDoContacto(contacto);
    expect(form.cargo).toBe('Comprador');
    expect(form.email).toBe('');
    expect(form.canalPreferido).toBe('WHATSAPP');
  });
});

describe('alternarPapel', () => {
  it('liga e desliga um papel', () => {
    expect(alternarPapel([], 'DECIDE')).toEqual(['DECIDE']);
    expect(alternarPapel(['DECIDE'], 'DECIDE')).toEqual([]);
  });

  it('mantém a ordem pede, decide, recebe', () => {
    expect(alternarPapel(['RECEBE'], 'SOLICITA')).toEqual(['SOLICITA', 'RECEBE']);
  });
});

describe('problemaDoContacto', () => {
  it('aceita um contacto só com o nome', () => {
    expect(problemaDoContacto({ ...formularioDoContacto(), nome: 'Rui' })).toBeNull();
  });

  it('exige o nome', () => {
    expect(problemaDoContacto({ ...formularioDoContacto(contacto), nome: '  ' })).toEqual({
      campo: 'nome',
      chave: 'nome_obrigatorio',
    });
  });

  it('recusa um telefone novo inválido', () => {
    const form = { ...formularioDoContacto(contacto), telefone: '84' };
    expect(problemaDoContacto(form, contacto.telefone)).toEqual({
      campo: 'telefone',
      chave: 'telefone_invalido',
    });
  });

  it('não volta a julgar o telefone que já estava gravado', () => {
    const antigo = { ...contacto, telefone: '8412' };
    expect(problemaDoContacto(formularioDoContacto(antigo), antigo.telefone)).toBeNull();
  });

  it('não deixa preferir o e-mail sem e-mail', () => {
    const form = { ...formularioDoContacto(contacto), canalPreferido: 'EMAIL' as const };
    expect(problemaDoContacto(form, contacto.telefone)?.chave).toBe('canal_sem_email');
  });

  it('não deixa preferir o WhatsApp sem telefone', () => {
    const form = { ...formularioDoContacto(contacto), telefone: '' };
    expect(problemaDoContacto(form, contacto.telefone)?.chave).toBe('canal_sem_telefone');
  });
});

describe('payloadDoContacto', () => {
  it('ao criar, envia só o que foi preenchido', () => {
    const form = { ...formularioDoContacto(), nome: ' Rui ', papeis: ['DECIDE' as const] };
    expect(payloadDoContacto(form)).toEqual({ nome: 'Rui', papeis: ['DECIDE'] });
  });

  it('ao editar, envia tudo, com null no que ficou vazio', () => {
    const form = { ...formularioDoContacto(contacto), cargo: '', papeis: [] };
    expect(payloadDoContacto(form, true)).toEqual({
      nome: 'Rui Matsinhe',
      cargo: null,
      papeis: [],
      telefone: '84 123 4567',
      email: null,
      canalPreferido: 'WHATSAPP',
      horarioPreferido: null,
      idioma: 'pt',
    });
  });
});

describe('eCampoDoContacto', () => {
  it('reconhece os campos do formulário, para mostrar o erro do servidor junto a eles', () => {
    expect(eCampoDoContacto('canalPreferido')).toBe(true);
    expect(eCampoDoContacto('motivo')).toBe(false);
  });
});
