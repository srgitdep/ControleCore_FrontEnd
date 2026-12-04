/**
 * Os avisos push neste aparelho (plano §4.8, P2): a parte que fala com o navegador.
 *
 * A subscrição é **do navegador**, não da pessoa. Por isso, ao sair da conta, larga-se (`largarPush`): sem
 * isso o telemóvel continuava a mostrar os avisos de quem saiu — no estafeta, com a morada do cliente.
 */

export interface PushDoAparelho {
  /** O worker que recebe os avisos e o seu âmbito: separado por tipo de utilizador. */
  worker: string;
  ambito: string;
  /** No iPhone só há push com a aplicação no ecrã inicial: só se ensina onde isso é possível. */
  instalavel: boolean;
  chave: () => Promise<string | null>;
  subscrever: (dados: PushSubscriptionJSON) => Promise<unknown>;
  anular: (endpoint: string) => Promise<unknown>;
}

export type EstadoDoPush = 'sem_suporte' | 'desligado' | 'instalar' | 'por_pedir' | 'activo' | 'recusado';

const LIMITE_AO_SAIR_MS = 3000;

/** Muda a cada saída, para quem entra a seguir não herdar o estado guardado. */
let geracao = 0;
export const geracaoDoPush = () => geracao;

/** A chave pública vem em base64url; `pushManager.subscribe` pede bytes. */
export function chaveParaBytes(chave: string): Uint8Array<ArrayBuffer> {
  const base64 = chave.replace(/-/g, '+').replace(/_/g, '/');
  const texto = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < texto.length; i += 1) bytes[i] = texto.charCodeAt(i);
  return bytes;
}

export function mesmaChave(actual: ArrayBuffer | null | undefined, chave: string): boolean {
  // Há navegadores que não dizem a chave usada: não se deita fora uma subscrição por isso.
  if (!actual) return true;
  const a = new Uint8Array(actual);
  const b = chaveParaBytes(chave);
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

const suportado = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// O iPad apresenta-se como Mac; o ecrã táctil distingue-o.
const eIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const instalada = () => window.matchMedia('(display-mode: standalone)').matches;

async function registo(push: PushDoAparelho): Promise<ServiceWorkerRegistration | undefined> {
  const todos = await navigator.serviceWorker.getRegistrations();
  return todos.find((r) => new URL(r.scope).pathname === push.ambito);
}

async function registoActivo(push: PushDoAparelho): Promise<ServiceWorkerRegistration> {
  const r = await navigator.serviceWorker.register(push.worker, { scope: push.ambito });
  const novo = r.active ? null : (r.installing ?? r.waiting);
  if (novo) {
    await new Promise<void>((ok, falha) => {
      const ver = () => {
        if (novo.state === 'activated') ok();
        else if (novo.state === 'redundant') falha(new Error('O worker não arrancou.'));
      };
      novo.addEventListener('statechange', ver);
      ver();
    });
  }
  return r;
}

async function subscrever(push: PushDoAparelho, chave: string): Promise<void> {
  const r = await registoActivo(push);
  let s = await r.pushManager.getSubscription();
  if (s && !mesmaChave(s.options.applicationServerKey, chave)) {
    await s.unsubscribe();
    s = null;
  }
  s ??= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveParaBytes(chave) });
  const { endpoint, keys } = s.toJSON();
  await push.subscrever({ endpoint, keys });
}

/**
 * O estado deste aparelho. Já activo, renova a subscrição no servidor: mantém-na viva (apaga-se ao fim de 90
 * dias sem sinal) e passa-a para quem está agora com sessão.
 */
export async function consultarPush(push: PushDoAparelho): Promise<EstadoDoPush> {
  const chave = await push.chave();
  if (!chave) return 'desligado';
  if (!suportado()) return push.instalavel && eIos() && !instalada() ? 'instalar' : 'sem_suporte';
  if (Notification.permission === 'denied') return 'recusado';
  if (Notification.permission !== 'granted') return 'por_pedir';
  if (!(await (await registo(push))?.pushManager.getSubscription())) return 'por_pedir';
  await subscrever(push, chave);
  return 'activo';
}

/** Chamar directamente do toque num botão: o Safari recusa o pedido de permissão fora disso. */
export async function activarPush(push: PushDoAparelho): Promise<EstadoDoPush> {
  const permissao = await Notification.requestPermission();
  if (permissao !== 'granted') return permissao === 'denied' ? 'recusado' : 'por_pedir';
  const chave = await push.chave();
  if (!chave) return 'desligado';
  await subscrever(push, chave);
  return 'activo';
}

export async function desactivarPush(push: PushDoAparelho): Promise<EstadoDoPush> {
  const s = await (await registo(push))?.pushManager.getSubscription();
  if (s) {
    // Primeiro no aparelho: é o que garante que não chega mais nada. O servidor apaga a morta no envio seguinte.
    await s.unsubscribe();
    await push.anular(s.endpoint).catch(() => undefined);
  }
  return 'por_pedir';
}

/** Antes de sair da conta. Nunca falha nem prende a saída. */
export async function largarPush(push: PushDoAparelho): Promise<void> {
  geracao += 1;
  if (!suportado()) return;
  await Promise.race([
    desactivarPush(push).catch(() => undefined),
    new Promise((ok) => setTimeout(ok, LIMITE_AO_SAIR_MS)),
  ]);
}
