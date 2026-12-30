/**
 * Torna instalável a parte do sistema que está montada: liga o manifest e as etiquetas do iPhone, e
 * regista o *service worker*.
 *
 * Há duas aplicações instaláveis, cada uma com o seu manifest: o ControlBusiness (gestão e PDV) e a
 * do estafeta. A loja, o portal do fornecedor e o site público não o são. Por isso o `index.html`
 * não tem manifest nenhum: quem o liga é o invólucro de cada aplicação, e só enquanto está montado.
 */
export interface AplicacaoInstalavel {
  manifest: string;
  /** O nome por baixo do ícone no iPhone, que não lê o do manifest em todas as versões. */
  nome: string;
  cor: string;
  iconeIphone: string;
  worker: string;
  ambito: string;
}

/** Devolve a função que desliga tudo, para o fim do `useEffect`. */
export function ligarPwa(aplicacao: AplicacaoInstalavel): () => void {
  const elementos: HTMLElement[] = [];

  const acrescentar = (tag: 'link' | 'meta', atributos: Record<string, string>) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    document.head.appendChild(el);
    elementos.push(el);
  };

  acrescentar('link', { rel: 'manifest', href: aplicacao.manifest });
  acrescentar('link', { rel: 'apple-touch-icon', href: aplicacao.iconeIphone });
  acrescentar('meta', { name: 'theme-color', content: aplicacao.cor });
  // O iOS só trata a página como aplicação (ecrã inteiro) com estas duas.
  acrescentar('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  acrescentar('meta', { name: 'apple-mobile-web-app-title', content: aplicacao.nome });

  // Só em produção: em desenvolvimento não há worker e um registo falhado só faz ruído.
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(aplicacao.worker, { scope: aplicacao.ambito }).catch(() => undefined);
  }

  return () => elementos.forEach((el) => el.remove());
}
