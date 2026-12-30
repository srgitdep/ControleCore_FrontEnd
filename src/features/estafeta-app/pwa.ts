/**
 * A parte «instalável» da aplicação do estafeta (plano §4.5, D6), só nas rotas `/estafeta`. O
 * ControlBusiness é outra aplicação, com o seu manifest e o seu worker (`shared/pwa/pwaDoSistema.ts`).
 *
 * ## O que o *service worker* guarda
 *
 * Só ficheiros da aplicação (`/assets/`, com *hash* no nome) e as páginas `/estafeta` — para abrir
 * depressa e mostrar o casco sem rede. **Nunca a API**: dados de entregas velhos seriam pior do que um
 * aviso «sem ligação». Ver a configuração em `vite.config.ts`.
 */
import { ligarPwa, type AplicacaoInstalavel } from '@/shared/pwa/ligarPwa';

export const PWA_DO_ESTAFETA: AplicacaoInstalavel = {
  manifest: '/estafeta.webmanifest',
  nome: 'Estafeta',
  cor: '#2563eb',
  iconeIphone: '/icons/apple-touch-icon.png',
  worker: '/sw.js',
  ambito: '/estafeta/',
};

/** Liga a PWA do estafeta; devolve a função que a desliga (ao sair das rotas `/estafeta`). */
export function ligarPwaDoEstafeta(): () => void {
  const desligar = ligarPwa(PWA_DO_ESTAFETA);

  // O iPhone com «ilha»/barra de gestos só deixa a página desenhar até à zona segura; sem `viewport-fit=cover` o
  // `env(safe-area-inset-*)` vale 0 e a barra fixa do fundo fica colada ao indicador de início. Só aqui: o resto
  // do ERP não foi desenhado para ir até à borda.
  const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  const viewportOriginal = viewport?.content;
  if (viewport && !viewport.content.includes('viewport-fit')) viewport.content += ', viewport-fit=cover';
  // O «puxar para recarregar» do Android recarregava a página a meio de uma entrega ao arrastar a lista.
  document.documentElement.style.overscrollBehaviorY = 'none';

  return () => {
    desligar();
    if (viewport && viewportOriginal !== undefined) viewport.content = viewportOriginal;
    document.documentElement.style.overscrollBehaviorY = '';
  };
}
