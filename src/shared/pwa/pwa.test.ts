import { afterEach, describe, expect, it, vi } from 'vitest';
import workerDoSistema from '../../../public/sistema-sw.js?raw';
import { PWA_DO_ESTAFETA } from '@/features/estafeta-app/pwa';
import { pushDaGestao } from '@/shared/notificacoes/pushDaGestao';
import { estadoDaInstalacao } from './instalacao';
import { PWA_DO_SISTEMA } from './pwaDoSistema';

const manifests = import.meta.glob<string>('../../../public/*.webmanifest', { query: '?raw', import: 'default', eager: true });
const icones = Object.keys(import.meta.glob('../../../public/icons/*.png'));

afterEach(() => vi.unstubAllGlobals());

describe('as duas aplicações instaláveis', () => {
  const ler = (m: string) => JSON.parse(manifests[`../../../public${m}`]);

  it.each([PWA_DO_SISTEMA, PWA_DO_ESTAFETA])('$nome: o manifest e o código dizem o mesmo, e os ícones existem', (app) => {
    const manifest = ler(app.manifest);
    expect(manifest.scope).toBe(app.ambito);
    expect(manifest.theme_color).toBe(app.cor);
    expect(manifest.start_url.startsWith(manifest.scope)).toBe(true);
    for (const icone of [app.iconeIphone, ...manifest.icons.map((i: { src: string }) => i.src)]) {
      expect(icones).toContain(`../../../public${icone}`);
    }
  });

  it('são duas aplicações diferentes para o browser', () => {
    const id = (m: string) => ler(m).id ?? ler(m).start_url;
    expect(id(PWA_DO_SISTEMA.manifest)).not.toBe(id(PWA_DO_ESTAFETA.manifest));
  });

  it('🔴 os avisos da gestão usam o worker da aplicação: dois no mesmo âmbito substituíam-se', () => {
    expect(pushDaGestao).toMatchObject({ worker: PWA_DO_SISTEMA.worker, ambito: PWA_DO_SISTEMA.ambito });
  });
});

describe('estadoDaInstalacao', () => {
  it('já instalada, não se oferece', () => {
    expect(estadoDaInstalacao({ instalada: true, ios: true, comPedido: true })).toBe('nao');
  });
  it('com o pedido do browser há botão; no iPhone explica-se; noutro browser nada', () => {
    expect(estadoDaInstalacao({ instalada: false, ios: false, comPedido: true })).toBe('pronta');
    expect(estadoDaInstalacao({ instalada: false, ios: true, comPedido: false })).toBe('iphone');
    expect(estadoDaInstalacao({ instalada: false, ios: false, comPedido: false })).toBe('nao');
  });
});

describe('sistema-sw.js', () => {
  function carregar(rede: () => Promise<unknown>) {
    const ouvintes: Record<string, (e: unknown) => void> = {};
    const guardados: string[] = [];
    const caches = {
      open: async () => ({ add: async (r: { url: string }) => void guardados.push(r.url) }),
      match: async (u: string) => (guardados.includes(u) ? `guardada ${u}` : undefined),
      keys: async () => ['sistema-antiga', 'estafeta-ficheiros'],
      delete: vi.fn(async () => true),
    };
    const importScripts = vi.fn();
    const self = {
      addEventListener: (n: string, f: (e: unknown) => void) => {
        ouvintes[n] = f;
      },
      skipWaiting: vi.fn(),
    };
    class Pedido {
      url: string;
      constructor(url: string) {
        this.url = url;
      }
    }
    const fetch = vi.fn(rede);
    new Function('self', 'caches', 'fetch', 'importScripts', 'Request', workerDoSistema)(self, caches, fetch, importScripts, Pedido);
    const disparar = async (nome: string, evento: object = {}) => {
      let resposta: unknown;
      let respondeu = false;
      ouvintes[nome]({
        ...evento,
        waitUntil: (p: unknown) => {
          resposta = p;
        },
        respondWith: (p: unknown) => {
          respondeu = true;
          resposta = p;
        },
      });
      return { respondeu, resposta: await resposta };
    };
    return { disparar, caches, guardados, importScripts, fetch };
  }
  const semRede = () => Promise.reject(new TypeError('Failed to fetch'));
  const abrir = { request: { mode: 'navigate', url: '/vendas' } };

  it('traz os avisos push e guarda só a página «Sem ligação»', async () => {
    const w = carregar(semRede);
    await w.disparar('install');
    expect(w.importScripts).toHaveBeenCalledWith('/push-handlers.js');
    expect(w.guardados).toEqual(['/sem-ligacao.html']);
  });

  it('com rede, a página é sempre a do servidor', async () => {
    const w = carregar(async () => 'do servidor');
    await w.disparar('install');
    expect((await w.disparar('fetch', abrir)).resposta).toBe('do servidor');
    expect(w.guardados).toEqual(['/sem-ligacao.html']);
  });

  it('sem rede, mostra a página «Sem ligação»', async () => {
    const w = carregar(semRede);
    await w.disparar('install');
    expect((await w.disparar('fetch', abrir)).resposta).toBe('guardada /sem-ligacao.html');
  });

  it('🔴 não toca na API nem nos ficheiros', async () => {
    const w = carregar(semRede);
    for (const mode of ['cors', 'same-origin', 'no-cors']) {
      expect((await w.disparar('fetch', { request: { mode, url: '/api/v1/produtos' } })).respondeu).toBe(false);
    }
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it('ao actualizar, apaga só o que é seu', async () => {
    const w = carregar(semRede);
    await w.disparar('activate');
    expect(w.caches.delete.mock.calls).toEqual([['sistema-antiga']]);
  });
});
