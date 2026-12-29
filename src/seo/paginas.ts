/**
 * As páginas que podem aparecer num motor de pesquisa.
 *
 * ## Fechado por omissão
 *
 * O que está nesta lista sai da compilação com o texto já no HTML, título e descrição próprios
 * e lugar no `sitemap.xml` (`gerar.tsx`). **Tudo o resto recebe a `app.html`, que diz
 * `noindex`**: uma rota nova não aparece no Google sem alguém a acrescentar aqui, e um painel ou
 * um carrinho nunca lá vão parar por esquecimento.
 *
 * Uma página nova pede três coisas: uma linha aqui, os textos em `locales/<língua>/site.json`
 * → `METADADOS`, e o componente em `gerar.tsx`. Pede também a regra em `vercel.json`, que o
 * teste `vercel.test.ts` exige.
 */
import type ptSite from '@/locales/pt/site.json';

/** O domínio principal. O que não tem `www` e o endereço antigo da Vercel redireccionam para aqui. */
export const SITIO = 'https://www.controlbusiness.co.mz';

export type ChaveDePagina = keyof (typeof ptSite)['METADADOS']['PAGINAS'];

export interface PaginaPublica {
  caminho: string;
  /** Onde estão o título e a descrição: `site.json` → `METADADOS.PAGINAS.<chave>`. */
  chave: ChaveDePagina;
  /** Quando o conteúdo mudou pela última vez. Vai para o mapa do sítio: só se mexe quando o texto muda. */
  revistaEm: `${number}-${number}-${number}`;
}

export const PAGINAS_PUBLICAS: readonly PaginaPublica[] = [
  { caminho: '/', chave: 'INICIO', revistaEm: '2026-12-29' },
  { caminho: '/precos', chave: 'PRECOS', revistaEm: '2026-12-29' },
  // Nestas duas a data também aparece na página, como «Revisto em».
  { caminho: '/termos', chave: 'TERMOS', revistaEm: '2026-12-29' },
  { caminho: '/privacidade', chave: 'PRIVACIDADE', revistaEm: '2026-12-29' },
];

/** A página pública deste caminho. `/precos/` é a mesma que `/precos`. */
export function paginaPublica(caminho: string): PaginaPublica | undefined {
  const limpo = caminho.replace(/\/+$/, '') || '/';
  return PAGINAS_PUBLICAS.find((p) => p.caminho === limpo);
}

export function enderecoCompleto(caminho: string): string {
  return new URL(caminho, SITIO).href;
}

/** `/precos` → `precos/index.html`: onde a página fica na pasta publicada. */
export function ficheiroDaPagina(caminho: string): string {
  return caminho === '/' ? 'index.html' : `${caminho.slice(1)}/index.html`;
}
