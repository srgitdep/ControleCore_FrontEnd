import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { api } from './axios';

const adaptadorOriginal = api.defaults.adapter;
let localizacao: { pathname: string; href: string };

const recusa = (config: InternalAxiosRequestConfig, status: number) =>
  Promise.reject(
    new AxiosError(`HTTP ${status}`, 'ERR', config, null, {
      status,
      data: {},
      statusText: '',
      headers: {},
      config,
    }),
  );

/** A API responde 401 (token expirado) a tudo; `renovar` decide o que faz `/auth/refresh`. */
function comTokenExpirado(renovar: (config: InternalAxiosRequestConfig) => Promise<never>) {
  api.defaults.adapter = (config) =>
    config.url?.includes('/auth/refresh') ? renovar(config) : recusa(config, 401);
}

describe('renovação da sessão', () => {
  beforeEach(() => {
    localizacao = { pathname: '/vendas', href: '/vendas' };
    vi.stubGlobal('window', { location: localizacao, dispatchEvent: vi.fn() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    api.defaults.adapter = adaptadorOriginal;
  });

  it.each([401, 403])('o servidor recusa a sessão (%i): vai para o login', async (status) => {
    comTokenExpirado((c) => recusa(c, status));
    await expect(api.get('/produtos')).rejects.toThrow();
    expect(localizacao.href).toBe('/login');
  });

  // O token dura 15 minutos: uma quebra de rede nesse instante tirava o caixa do PDV.
  it('sem rede: o pedido falha, mas a pessoa fica onde está', async () => {
    comTokenExpirado((c) => Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', c)));
    await expect(api.get('/produtos')).rejects.toThrow('Network Error');
    expect(localizacao.href).toBe('/vendas');
  });

  it.each([429, 500, 502, 504])('a API falha (%i): a pessoa fica onde está', async (status) => {
    comTokenExpirado((c) => recusa(c, status));
    await expect(api.get('/produtos')).rejects.toThrow();
    expect(localizacao.href).toBe('/vendas');
  });

  it('depois de uma falha, o pedido seguinte volta a tentar renovar', async () => {
    const renovar = vi.fn((c: InternalAxiosRequestConfig) => recusa(c, 502));
    comTokenExpirado(renovar);
    await expect(api.get('/produtos')).rejects.toThrow();
    await expect(api.get('/produtos')).rejects.toThrow();
    expect(renovar).toHaveBeenCalledTimes(2);
  });
});
