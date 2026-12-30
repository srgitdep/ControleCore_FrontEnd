import { describe, expect, it } from 'vitest';
import { jaRegistadaDiferente, respostaIncerta } from './cobranca';

const resposta = (status: number, codigo?: string) => ({ response: { status, data: { codigo } } });

describe('respostaIncerta', () => {
  it('sem resposta, ou com o servidor em falha, a venda pode ter ficado registada', () => {
    expect(respostaIncerta(new Error('Network Error'))).toBe(true);
    expect(respostaIncerta(resposta(500))).toBe(true);
    expect(respostaIncerta(resposta(502))).toBe(true);
    expect(respostaIncerta(resposta(503))).toBe(true);
  });

  it('uma recusa é certa', () => {
    expect(respostaIncerta(resposta(400, 'venda.stock_insuficiente'))).toBe(false);
    expect(respostaIncerta(resposta(409, 'venda.ja_registada_diferente'))).toBe(false);
  });
});

it('jaRegistadaDiferente reconhece só esse conflito', () => {
  expect(jaRegistadaDiferente(resposta(409, 'venda.ja_registada_diferente'))).toBe(true);
  expect(jaRegistadaDiferente(resposta(409, 'venda.stock_consumido_concorrente'))).toBe(false);
  expect(jaRegistadaDiferente(new Error('Network Error'))).toBe(false);
});
