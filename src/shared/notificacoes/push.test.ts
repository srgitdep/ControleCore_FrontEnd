import { afterEach, describe, expect, it, vi } from 'vitest';
import handlers from '../../../public/push-handlers.js?raw';
import { activarPush, chaveParaBytes, consultarPush, desactivarPush, largarPush, mesmaChave } from './push';
import type { PushDoAparelho } from './push';

const CHAVE = 'AQID-_8';

interface Subscricao {
  endpoint: string;
  options: { applicationServerKey: ArrayBuffer };
  unsubscribe: () => Promise<boolean>;
  toJSON: () => PushSubscriptionJSON;
}

/** Um navegador de faz-de-conta, com uma subscrição opcional no âmbito `/loja/`. */
function navegador({ permissao = 'granted', subscrito = true, chaveUsada = CHAVE, pedido = 'granted' } = {}) {
  const estado: { actual: Subscricao | null } = { actual: null };
  const nova = (endpoint: string, chave: string): Subscricao => ({
    endpoint,
    options: { applicationServerKey: chaveParaBytes(chave).buffer },
    unsubscribe: async () => {
      estado.actual = null;
      return true;
    },
    toJSON: () => ({ endpoint, expirationTime: null, keys: { p256dh: 'p', auth: 'a' } }),
  });
  if (subscrito) estado.actual = nova('https://fcm.googleapis.com/velha', chaveUsada);
  const registo = {
    scope: 'https://x.test/loja/',
    active: {},
    pushManager: {
      getSubscription: async () => estado.actual,
      subscribe: vi.fn(async () => {
        estado.actual = nova('https://fcm.googleapis.com/nova', CHAVE);
        return estado.actual;
      }),
    },
  };
  vi.stubGlobal('navigator', {
    userAgent: 'Android',
    maxTouchPoints: 1,
    serviceWorker: { getRegistrations: async () => [registo], register: async () => registo },
  });
  vi.stubGlobal('window', { PushManager: {}, Notification: {}, matchMedia: () => ({ matches: false }) });
  vi.stubGlobal('Notification', { permission: permissao, requestPermission: async () => pedido });
  return { estado, registo };
}

const api = (extra: Partial<PushDoAparelho> = {}): PushDoAparelho => ({
  worker: '/push-handlers.js',
  ambito: '/loja/',
  instalavel: false,
  chave: async () => CHAVE,
  subscrever: vi.fn(async () => ({})),
  anular: vi.fn(async () => ({})),
  ...extra,
});

afterEach(() => vi.unstubAllGlobals());

describe('a chave', () => {
  it('lê base64url sem enchimento', () => {
    expect([...chaveParaBytes(CHAVE)]).toEqual([1, 2, 3, 251, 255]);
  });
  it('compara, e sem chave conhecida não deita fora a subscrição', () => {
    expect(mesmaChave(chaveParaBytes(CHAVE).buffer, CHAVE)).toBe(true);
    expect(mesmaChave(chaveParaBytes('AQID').buffer, CHAVE)).toBe(false);
    expect(mesmaChave(null, CHAVE)).toBe(true);
  });
});

describe('consultarPush', () => {
  it('sem chave no servidor, desligado', async () => {
    navegador();
    expect(await consultarPush(api({ chave: async () => null }))).toBe('desligado');
  });
  it('activo: renova no servidor só com o que o servidor aceita', async () => {
    navegador();
    const a = api();
    expect(await consultarPush(a)).toBe('activo');
    expect(a.subscrever).toHaveBeenCalledWith({ endpoint: 'https://fcm.googleapis.com/velha', keys: { p256dh: 'p', auth: 'a' } });
  });
  it('chave trocada no servidor: subscreve de novo', async () => {
    const { registo } = navegador({ chaveUsada: 'AQID' });
    expect(await consultarPush(api())).toBe('activo');
    expect(registo.pushManager.subscribe).toHaveBeenCalledOnce();
  });
  it('nunca pede a permissão sozinho', async () => {
    const { registo } = navegador({ permissao: 'default', subscrito: false });
    expect(await consultarPush(api())).toBe('por_pedir');
    expect(registo.pushManager.subscribe).not.toHaveBeenCalled();
  });
  it('a subscrição de outro âmbito não conta como sua', async () => {
    navegador();
    expect(await consultarPush(api({ ambito: '/' }))).toBe('por_pedir');
  });
  it('recusado', async () => {
    navegador({ permissao: 'denied' });
    expect(await consultarPush(api())).toBe('recusado');
  });
  it('iPhone por instalar: ensina só onde se pode instalar', async () => {
    vi.stubGlobal('navigator', { userAgent: 'iPhone', maxTouchPoints: 5 });
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    expect(await consultarPush(api({ instalavel: true }))).toBe('instalar');
    expect(await consultarPush(api())).toBe('sem_suporte');
  });
});

describe('activar e largar', () => {
  it('permissão recusada: não subscreve', async () => {
    const { registo } = navegador({ subscrito: false, pedido: 'denied' });
    expect(await activarPush(api())).toBe('recusado');
    expect(registo.pushManager.subscribe).not.toHaveBeenCalled();
  });
  it('permissão dada: subscreve e avisa o servidor', async () => {
    navegador({ subscrito: false });
    const a = api();
    expect(await activarPush(a)).toBe('activo');
    expect(a.subscrever).toHaveBeenCalledOnce();
  });
  it('desactivar anula no aparelho e no servidor', async () => {
    const { estado } = navegador();
    const a = api();
    expect(await desactivarPush(a)).toBe('por_pedir');
    expect(estado.actual).toBeNull();
    expect(a.anular).toHaveBeenCalledWith('https://fcm.googleapis.com/velha');
  });
  it('🔴 ao sair, o aparelho larga os avisos mesmo com o servidor em baixo', async () => {
    const { estado } = navegador();
    await largarPush(api({ anular: () => Promise.reject(new Error('rede')) }));
    expect(estado.actual).toBeNull();
  });
});

describe('push-handlers.js', () => {
  function carregar(janelas: { url: string; focus: () => void }[] = []) {
    const ouvintes: Record<string, (e: unknown) => void> = {};
    const self = {
      addEventListener: (nome: string, f: (e: unknown) => void) => {
        ouvintes[nome] = f;
      },
      location: { origin: 'https://x.test' },
      registration: { showNotification: vi.fn(async () => undefined) },
      clients: { matchAll: async () => janelas, openWindow: vi.fn(async () => undefined) },
    };
    new Function('self', handlers)(self);
    const disparar = async (nome: string, evento: object) => {
      let espera: Promise<unknown> | undefined;
      ouvintes[nome]({
        ...evento,
        waitUntil: (p: Promise<unknown>) => {
          espera = p;
        },
      });
      await espera;
    };
    return { self, disparar };
  }
  const clique = (url: string) => ({ notification: { close: () => undefined, data: { url } } });

  it('mostra o título e o corpo', async () => {
    const { self, disparar } = carregar();
    await disparar('push', { data: { json: () => ({ titulo: 'T', corpo: 'C', url: '/estafeta', etiqueta: 'n1' }) } });
    expect(self.registration.showNotification).toHaveBeenCalledWith(
      'T',
      expect.objectContaining({ body: 'C', tag: 'n1', data: { url: '/estafeta' } }),
    );
  });
  it('um corpo ilegível ainda mostra um aviso', async () => {
    const { self, disparar } = carregar();
    await disparar('push', { data: null });
    expect(self.registration.showNotification).toHaveBeenCalledOnce();
  });
  it('foca a janela já aberta no destino; senão abre outra', async () => {
    const focus = vi.fn();
    const { self, disparar } = carregar([{ url: 'https://x.test/estafeta/entregas/1', focus }]);
    await disparar('notificationclick', clique('/estafeta/entregas/1'));
    expect(focus).toHaveBeenCalledOnce();
    await disparar('notificationclick', clique('/estafeta/entregas/2'));
    expect(self.clients.openWindow).toHaveBeenCalledWith('https://x.test/estafeta/entregas/2');
  });
  it('🔴 nunca abre outro site', async () => {
    const { self, disparar } = carregar();
    await disparar('notificationclick', clique('https://mau.test/x'));
    expect(self.clients.openWindow).toHaveBeenCalledWith('https://x.test/');
  });
});
