import { useCallback, useSyncExternalStore } from 'react';

/** O evento do Chrome/Android que deixa a página oferecer a instalação; não existe no TypeScript DOM. */
interface PedidoDeInstalacao extends Event {
  prompt: () => Promise<void>;
}

/**
 * `pronta`: o browser deixa instalar com um botão. `iphone`: só à mão, em «Partilhar».
 * `nao`: já está instalada, ou este browser não o permite.
 */
export type EstadoDaInstalacao = 'pronta' | 'iphone' | 'nao';

export function aplicacaoInstalada(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

export function eIos(): boolean {
  // O iPad diz-se «Macintosh» desde o iPadOS 13; distingue-se pelo toque.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

export function estadoDaInstalacao({
  instalada,
  ios,
  comPedido,
}: {
  instalada: boolean;
  ios: boolean;
  comPedido: boolean;
}): EstadoDaInstalacao {
  if (instalada) return 'nao';
  if (comPedido) return 'pronta';
  return ios ? 'iphone' : 'nao';
}

// O browser avisa uma só vez, e quase sempre antes de o botão existir: guarda-se aqui. Com o manifest
// que estava ligado, para o botão de uma aplicação nunca instalar a outra.
let pedido: { evento: PedidoDeInstalacao; manifest: string } | null = null;
const ouvintes = new Set<() => void>();

function guardar(novo: typeof pedido) {
  pedido = novo;
  ouvintes.forEach((avisar) => avisar());
}

export function escutarInstalacao(): void {
  window.addEventListener('beforeinstallprompt', (evento) => {
    const manifest = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
    if (!manifest) return;
    // Sem isto, o Android põe a sua própria faixa no fundo do ecrã, por cima do botão de cobrar.
    evento.preventDefault();
    guardar({ evento: evento as PedidoDeInstalacao, manifest });
  });
  window.addEventListener('appinstalled', () => guardar(null));
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') escutarInstalacao();

const subscrever = (avisar: () => void) => {
  ouvintes.add(avisar);
  return () => ouvintes.delete(avisar);
};

export function useInstalacao(manifest: string): { estado: EstadoDaInstalacao; instalar: () => Promise<void> } {
  const estado = useSyncExternalStore(subscrever, () =>
    estadoDaInstalacao({ instalada: aplicacaoInstalada(), ios: eIos(), comPedido: pedido?.manifest === manifest }),
  );
  const instalar = useCallback(async () => {
    if (pedido?.manifest !== manifest) return;
    const { evento } = pedido;
    // Cada pedido só serve uma vez; se a pessoa recusar, o browser volta a avisar quando entender.
    guardar(null);
    await evento.prompt();
  }, [manifest]);

  return { estado, instalar };
}
