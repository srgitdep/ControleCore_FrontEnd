/**
 * O que se faz com um ficheiro já gerado: guardar, imprimir, partilhar.
 *
 * Funções soltas e sem React, para o menu de exportação e para quem precise delas noutro
 * sítio (o detalhe de uma transferência, de um inventário).
 */

/** Guarda o ficheiro na pasta de transferências do browser. */
export function guardarFicheiro(blob: Blob, nome: string): void {
  const url = URL.createObjectURL(blob);
  const ligacao = document.createElement('a');
  ligacao.href = url;
  ligacao.download = nome;
  ligacao.rel = 'noopener';
  document.body.appendChild(ligacao);
  ligacao.click();
  ligacao.remove();
  // O Safari ainda lê o URL depois do clique: revogar já cancelava o download.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Num telemóvel ou tablet imprime-se a partir do visualizador de PDF do sistema: um
 * `iframe` escondido com `print()` não funciona nem no Safari do iPhone nem no Chrome do
 * Android.
 */
export function eEcraTactil(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
}

/**
 * Abre já, ainda dentro do clique, a janela onde o PDF vai aparecer. Aberta depois de o
 * ficheiro chegar (depois de um `await`), o browser trata-a como pop-up e bloqueia-a.
 */
export function abrirJanelaParaPdf(): Window | null {
  return window.open('', '_blank');
}

/**
 * Imprime o PDF: no computador, a janela de impressão abre-se por cima da página; num ecrã
 * táctil, o PDF abre na `janela` (aberta no clique) e imprime-se de lá.
 */
export function imprimirPdf(blob: Blob, janela?: Window | null): void {
  const url = URL.createObjectURL(blob);
  if (janela) {
    janela.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 10 * 60_000);
    return;
  }

  const moldura = document.createElement('iframe');
  moldura.setAttribute('aria-hidden', 'true');
  moldura.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  moldura.src = url;
  moldura.onload = () => {
    try {
      moldura.contentWindow?.focus();
      moldura.contentWindow?.print();
    } catch {
      // Browser que não imprime PDFs dentro de um iframe: abre-o para imprimir de lá.
      window.open(url, '_blank');
    }
  };
  document.body.appendChild(moldura);
  // A janela de impressão bloqueia até fechar; o iframe só sai bem depois.
  window.setTimeout(() => {
    moldura.remove();
    URL.revokeObjectURL(url);
  }, 10 * 60_000);
}

/** O browser sabe partilhar ficheiros (telemóveis, Safari, Edge): abre a folha do sistema com WhatsApp, e-mail, etc. */
export function podePartilharFicheiros(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') return false;
  try {
    return navigator.canShare({
      files: [new File(['x'], 'lista.pdf', { type: 'application/pdf' })],
    });
  } catch {
    return false;
  }
}

export type ResultadoPartilha = 'partilhado' | 'cancelado' | 'sem-gesto';

/**
 * Partilha o ficheiro pela folha de partilha do sistema.
 *
 * `sem-gesto`: o browser recusou porque o ficheiro demorou a chegar e o clique «expirou»
 * (o Safari só aceita `share()` logo a seguir a um toque). Quem chama pede outro toque.
 */
export async function partilharFicheiro(
  blob: Blob,
  nome: string,
  titulo: string,
  texto: string,
): Promise<ResultadoPartilha> {
  const ficheiro = new File([blob], nome, { type: blob.type || 'application/octet-stream' });
  try {
    await navigator.share({ files: [ficheiro], title: titulo, text: texto });
    return 'partilhado';
  } catch (erro) {
    const nomeDoErro = (erro as { name?: string })?.name;
    if (nomeDoErro === 'AbortError') return 'cancelado';
    if (nomeDoErro === 'NotAllowedError') return 'sem-gesto';
    throw erro;
  }
}

/**
 * Uma conversa nova no WhatsApp com o texto escrito. O `wa.me` não leva anexos: quem usa
 * isto no computador anexa o ficheiro que acabou de descarregar.
 */
export function ligacaoWhatsApp(texto: string): string {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}
