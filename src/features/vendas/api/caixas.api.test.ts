import { beforeEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();
vi.mock('@/shared/config', () => ({ api: { get: (...args: unknown[]) => get(...args) } }));

import { obterMinhaSessao } from './caixas.api';

describe('obterMinhaSessao', () => {
  // Com chavetas: devolvido, o mock seria chamado pelo vitest como limpeza no fim do teste.
  beforeEach(() => {
    get.mockReset();
  });

  it('devolve a sessão aberta', async () => {
    get.mockResolvedValue({ data: { id: 'sessao-1' } });
    await expect(obterMinhaSessao()).resolves.toEqual({ id: 'sessao-1' });
  });

  it('o 404 quer dizer «sem sessão»: devolve null', async () => {
    get.mockRejectedValue({ response: { status: 404 } });
    await expect(obterMinhaSessao()).resolves.toBeNull();
  });

  it('🔴 uma falha de rede ou do servidor não passa por «sem sessão»', async () => {
    // Tratada como «sem sessão», o PDV pedia para abrir caixa a quem já o tinha aberto.
    get.mockRejectedValue({ response: { status: 500 } });
    await expect(obterMinhaSessao()).rejects.toMatchObject({ response: { status: 500 } });

    const semRede = new Error('Network Error');
    get.mockRejectedValue(semRede);
    await expect(obterMinhaSessao()).rejects.toBe(semRede);
  });
});
