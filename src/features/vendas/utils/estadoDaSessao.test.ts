import { describe, expect, it } from 'vitest';
import { estadoDaSessao } from './estadoDaSessao';

const SESSAO = { id: 's1' };

describe('estadoDaSessao', () => {
  // O React Query põe `isError` a `true` quando uma verificação em segundo plano falha, mesmo
  // com a sessão ainda em memória: uma quebra de rede mostrava o caixa como fechado.
  it('uma verificação que falha não fecha um caixa que se sabe aberto', () => {
    expect(estadoDaSessao({ sessao: SESSAO, aCarregar: false, erro: true })).toBe('aberta');
  });

  it('com sessão e sem erro, está aberta', () => {
    expect(estadoDaSessao({ sessao: SESSAO, aCarregar: false, erro: false })).toBe('aberta');
  });

  it('enquanto carrega pela primeira vez, ainda não se sabe', () => {
    expect(estadoDaSessao({ sessao: undefined, aCarregar: true, erro: false })).toBe('a_verificar');
  });

  it('sem sessão e com erro, não se pede para abrir caixa a quem talvez já o tenha', () => {
    expect(estadoDaSessao({ sessao: undefined, aCarregar: false, erro: true })).toBe('desconhecida');
    expect(estadoDaSessao({ sessao: null, aCarregar: false, erro: true })).toBe('desconhecida');
  });

  it('o servidor disse que não há sessão', () => {
    expect(estadoDaSessao({ sessao: null, aCarregar: false, erro: false })).toBe('sem_sessao');
  });
});
