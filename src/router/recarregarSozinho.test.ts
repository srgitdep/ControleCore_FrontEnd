import { describe, expect, it } from 'vitest';
import { INTERVALO_ENTRE_RECARGAS_MS, deveRecarregarSozinho } from './recarregarSozinho';

const AGORA = 1_800_000_000_000;
const caso = {
  porDescarregar: true,
  vendaPorTerminar: false,
  comLigacao: true,
  ultimaRecarga: null,
  agora: AGORA,
};

describe('deveRecarregarSozinho', () => {
  it('saiu uma versão nova e não há venda a meio: recarrega', () => {
    expect(deveRecarregarSozinho(caso)).toBe(true);
  });

  it('com uma venda por terminar, não: o carrinho vive só em memória', () => {
    expect(deveRecarregarSozinho({ ...caso, vendaPorTerminar: true })).toBe(false);
  });

  it('um erro da própria página não se resolve a recarregar sem fim', () => {
    expect(deveRecarregarSozinho({ ...caso, porDescarregar: false })).toBe(false);
  });

  it('sem ligação, não: trocava este ecrã pelo de erro do browser', () => {
    expect(deveRecarregarSozinho({ ...caso, comLigacao: false })).toBe(false);
  });

  it('se acabou de recarregar e voltou a falhar, mostra o ecrã em vez de entrar em ciclo', () => {
    expect(deveRecarregarSozinho({ ...caso, ultimaRecarga: AGORA - 5_000 })).toBe(false);
  });

  it('uma publicação mais tarde, na mesma aba, volta a recarregar', () => {
    expect(
      deveRecarregarSozinho({ ...caso, ultimaRecarga: AGORA - INTERVALO_ENTRE_RECARGAS_MS }),
    ).toBe(true);
  });
});
