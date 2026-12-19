import { describe, expect, it } from 'vitest';
import type { DecisaoDeContacto } from '../api/clientes.api';
import { chaveDaDecisao, decisoesDe, resumoDoEventoDeConsentimento } from './preferencias-contacto';

const decisao = (dados: Partial<DecisaoDeContacto>): DecisaoDeContacto => ({
  contactoId: null,
  finalidade: 'MARKETING',
  canal: 'WHATSAPP',
  estado: 'AUTORIZADO',
  origem: 'balcão',
  evidencia: null,
  desde: '2026-12-01T10:00:00.000Z',
  ...dados,
});

describe('decisoesDe', () => {
  const decisoes = [
    decisao({}),
    decisao({ contactoId: 'ct-1', estado: 'BLOQUEADO' }),
    decisao({ canal: 'SMS', estado: 'BLOQUEADO' }),
  ];

  it('separa as decisões do cliente das de cada contacto', () => {
    const doCliente = decisoesDe(decisoes, null);
    expect(doCliente.size).toBe(2);
    expect(doCliente.get(chaveDaDecisao('MARKETING', 'WHATSAPP'))?.estado).toBe('AUTORIZADO');

    const doContacto = decisoesDe(decisoes, 'ct-1');
    expect(doContacto.size).toBe(1);
    expect(doContacto.get(chaveDaDecisao('MARKETING', 'WHATSAPP'))?.estado).toBe('BLOQUEADO');
  });

  it('o que não foi decidido não está no mapa (desconhecido)', () => {
    expect(decisoesDe(decisoes, null).get(chaveDaDecisao('COBRANCA', 'EMAIL'))).toBeUndefined();
  });
});

describe('resumoDoEventoDeConsentimento', () => {
  it('lê o detalhe gravado pelo servidor', () => {
    expect(
      resumoDoEventoDeConsentimento({
        finalidade: 'MARKETING',
        canal: 'WHATSAPP',
        concedido: false,
        contactoNome: 'Rui',
        evidencia: 'pediu por WhatsApp',
        origem: 'telefone',
      }),
    ).toEqual({
      concedido: false,
      finalidade: 'MARKETING',
      canal: 'WHATSAPP',
      contactoNome: 'Rui',
      evidencia: 'pediu por WhatsApp',
    });
  });

  it('devolve null quando o detalhe não tem a forma esperada', () => {
    expect(resumoDoEventoDeConsentimento(null)).toBeNull();
    expect(resumoDoEventoDeConsentimento({ canal: 'WHATSAPP' })).toBeNull();
    expect(
      resumoDoEventoDeConsentimento({ finalidade: 'OUTRA', canal: 'SMS', concedido: true }),
    ).toBeNull();
  });
});
