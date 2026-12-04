import { describe, expect, it } from 'vitest';
import { origemFicaCom, quantidadeQueSegue, temCorte } from './aprovacao';

const previsao = { solicitada: 34, cedivel: 29, maximo: 34, disponivel: 34, minimo: 5 };

describe('temCorte', () => {
  it('há corte quando respeitar o mínimo dá menos do que o pedido', () => {
    expect(temCorte(previsao)).toBe(true);
    expect(temCorte({ ...previsao, cedivel: 34 })).toBe(false);
    expect(temCorte(null)).toBe(false);
  });
});

describe('origemFicaCom', () => {
  it('o que sobra na origem, nunca negativo', () => {
    expect(origemFicaCom(previsao, 29)).toBe(5);
    expect(origemFicaCom(previsao, 34)).toBe(0);
    expect(origemFicaCom(previsao, 40)).toBe(0);
  });
});

describe('quantidadeQueSegue', () => {
  it('antes de aprovar, a pedida', () => {
    expect(quantidadeQueSegue({ quantidadeSolicitada: 34, quantidadeExpedida: null })).toEqual({ segue: 34, reduzida: false });
  });

  it('depois de aprovada, a reservada — e diz se ficou abaixo da pedida', () => {
    expect(quantidadeQueSegue({ quantidadeSolicitada: 34, quantidadeExpedida: 29 })).toEqual({ segue: 29, reduzida: true });
    expect(quantidadeQueSegue({ quantidadeSolicitada: 3, quantidadeExpedida: 3 })).toEqual({ segue: 3, reduzida: false });
  });
});
