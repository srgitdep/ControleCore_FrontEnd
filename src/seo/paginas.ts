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
 *
 * ## Uma língua, um endereço
 *
 * Um motor de pesquisa guarda um texto por endereço: três línguas em `/` eram uma só, a
 * portuguesa. Cada tradução tem por isso o seu (`/en`, `/zh`), e as versões apontam umas para as
 * outras (`hreflang`). Uma página sem tradução publicada tem só o endereço português.
 */
import type { Idioma } from '@/i18n';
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
  lingua: Idioma;
}

const PAGINAS: readonly (Pick<PaginaPublica, 'chave' | 'revistaEm'> & {
  caminhos: { pt: string } & Partial<Record<Idioma, string>>;
})[] = [
  { chave: 'INICIO', caminhos: { pt: '/', en: '/en', zh: '/zh' }, revistaEm: '2026-12-29' },
  { chave: 'PRECOS', caminhos: { pt: '/precos', en: '/en/pricing', zh: '/zh/pricing' }, revistaEm: '2026-12-29' },
  // As páginas de conteúdo (`features/conteudo`) começam em português; uma tradução pede só o caminho.
  { chave: 'SOFTWARE_PARA_LOJAS', caminhos: { pt: '/software-para-supermercados-e-lojas' }, revistaEm: '2026-12-30' },
  { chave: 'CONTROLO_DE_STOCK', caminhos: { pt: '/controlo-de-stock' }, revistaEm: '2026-12-30' },
  { chave: 'PERGUNTAS_FREQUENTES', caminhos: { pt: '/perguntas-frequentes' }, revistaEm: '2026-12-30' },
  // Só em português, que é a versão que vale. A data também aparece na página, como «Revisto em».
  { chave: 'TERMOS', caminhos: { pt: '/termos' }, revistaEm: '2026-12-29' },
  { chave: 'PRIVACIDADE', caminhos: { pt: '/privacidade' }, revistaEm: '2026-12-29' },
];

/** Uma linha por endereço. */
export const PAGINAS_PUBLICAS: readonly PaginaPublica[] = PAGINAS.flatMap(({ caminhos, ...pagina }) =>
  Object.entries(caminhos).map(([lingua, caminho]) => ({ ...pagina, caminho, lingua: lingua as Idioma })),
);

/** A página pública deste caminho. `/precos/` é a mesma que `/precos`. */
export function paginaPublica(caminho: string): PaginaPublica | undefined {
  const limpo = caminho.replace(/\/+$/, '') || '/';
  return PAGINAS_PUBLICAS.find((p) => p.caminho === limpo);
}

/** A mesma página em todas as línguas em que está publicada, com ela própria incluída. */
export function versoesDaPagina(chave: ChaveDePagina): readonly PaginaPublica[] {
  return PAGINAS_PUBLICAS.filter((p) => p.chave === chave);
}

/**
 * O mesmo destino, no endereço da língua pedida: `/#modulos` em inglês é `/en#modulos`. O que não
 * tem versão nessa língua — os termos, o login, a loja — fica como está.
 */
export function caminhoNaLingua(destino: string, lingua: Idioma): string {
  const [, caminho, resto] = /^([^?#]*)(.*)$/.exec(destino)!;
  if (!caminho) return destino; // só uma âncora: fica-se na mesma página
  const pagina = paginaPublica(caminho);
  const versao = pagina && versoesDaPagina(pagina.chave).find((p) => p.lingua === lingua);
  return versao ? versao.caminho + resto : destino;
}

export function enderecoCompleto(caminho: string): string {
  return new URL(caminho, SITIO).href;
}

/** `/precos` → `precos/index.html`: onde a página fica na pasta publicada. */
export function ficheiroDaPagina(caminho: string): string {
  return caminho === '/' ? 'index.html' : `${caminho.slice(1)}/index.html`;
}
