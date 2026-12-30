import type { AplicacaoInstalavel } from './ligarPwa';

/**
 * O ControlBusiness (gestão e PDV) como aplicação instalada.
 *
 * O *service worker* tem o âmbito `/` porque as páginas da gestão vivem todas na raiz (`/vendas`,
 * `/stock`…). **Não guarda páginas, ficheiros nem respostas da API**: sem rede, mostra
 * `sem-ligacao.html` e mais nada. Guardar páginas punha a correr versões antigas depois de cada
 * publicação, e guardar dados mostrava stock e preços que já não são esses.
 */
export const PWA_DO_SISTEMA: AplicacaoInstalavel = {
  manifest: '/sistema.webmanifest',
  nome: 'ControlBusiness',
  cor: '#1d4ed8',
  iconeIphone: '/icons/sistema-apple-touch.png',
  worker: '/sistema-sw.js',
  ambito: '/',
};
