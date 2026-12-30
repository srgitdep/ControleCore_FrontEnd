/**
 * O HTML que sai da compilação: a cabeça de cada página pública, a `app.html`, o mapa e o
 * `robots.txt`. Só texto, sem React nem ficheiros — quem os lê e escreve é
 * `scripts/gerar-paginas.mjs`.
 */
import { LANG_DA_PAGINA, type Idioma } from '@/i18n';
import { SITIO, enderecoCompleto, versoesDaPagina, type PaginaPublica } from './paginas';

export interface Cabeca {
  titulo: string;
  descricao: string;
  marca: string;
  /** O que diz a imagem de partilha, para quem não a vê. */
  altDaImagem: string;
  dados: unknown;
}

const IMAGEM_DE_PARTILHA = { caminho: '/partilha/controlbusiness.png', largura: 1200, altura: 630 };

/** `zh-Hans` e não `zh-CN`: quem lê chinês em Moçambique não está na China. */
export const HREFLANG: Record<Idioma, string> = { pt: 'pt', en: 'en', zh: 'zh-Hans' };
const OG_LOCALE: Record<Idioma, string> = { pt: 'pt_MZ', en: 'en_GB', zh: 'zh_CN' };

/**
 * As versões da página, em cada uma delas: o Google só aceita a ligação se for nos dois sentidos.
 * `x-default` é a que se mostra a quem não lê nenhuma das três.
 */
function ligacoesEntreLinguas(pagina: PaginaPublica): string[] {
  const versoes = versoesDaPagina(pagina.chave);
  if (versoes.length < 2) return [];
  const ligacao = (lingua: string, caminho: string) =>
    `<link rel="alternate" hreflang="${lingua}" href="${enderecoCompleto(caminho)}" />`;
  return [
    ...versoes.map((v) => ligacao(HREFLANG[v.lingua], v.caminho)),
    ...versoes.filter((v) => v.lingua === 'pt').map((v) => ligacao('x-default', v.caminho)),
  ];
}

const escapar = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** O `<` dentro do JSON fecharia o `<script>` se um texto trouxesse `</script>`. */
const jsonEmHtml = (dados: unknown) => JSON.stringify(dados).replace(/</g, '\\u003c');

export function cabecaDaPagina(pagina: PaginaPublica, cabeca: Cabeca): string {
  const endereco = enderecoCompleto(pagina.caminho);
  const imagem = enderecoCompleto(IMAGEM_DE_PARTILHA.caminho);
  const titulo = escapar(cabeca.titulo);
  const descricao = escapar(cabeca.descricao);

  return [
    `<title>${titulo}</title>`,
    `<meta name="description" content="${descricao}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${endereco}" />`,
    ...ligacoesEntreLinguas(pagina),
    // Open Graph: é daqui que o WhatsApp, o Facebook e o LinkedIn tiram a imagem e o resumo.
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapar(cabeca.marca)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[pagina.lingua]}" />`,
    `<meta property="og:url" content="${endereco}" />`,
    `<meta property="og:title" content="${titulo}" />`,
    `<meta property="og:description" content="${descricao}" />`,
    `<meta property="og:image" content="${imagem}" />`,
    `<meta property="og:image:width" content="${IMAGEM_DE_PARTILHA.largura}" />`,
    `<meta property="og:image:height" content="${IMAGEM_DE_PARTILHA.altura}" />`,
    `<meta property="og:image:alt" content="${escapar(cabeca.altDaImagem)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${jsonEmHtml(cabeca.dados)}</script>`,
  ].join('\n    ');
}

const MARCA_DA_CABECA = /<!--metadados-->[\s\S]*?<!--\/metadados-->/;
const RAIZ_VAZIA = '<div id="root"></div>';

/**
 * Esvazia a página gerada antes de se ver, quando não é ela que vai aparecer: quem tem sessão
 * na página inicial segue para o painel, e quem escolheu inglês ou mandarim não vê um relâmpago de
 * português. Um endereço traduzido mostra-se sempre: ali a língua é a do endereço. Corre logo a
 * seguir ao texto, antes da primeira pintura. Um robô não tem nada guardado, por isso lê sempre a
 * página.
 */
function esvaziarSeNaoForParaMostrar(pagina: PaginaPublica): string {
  const razoes = [
    ...(pagina.chave === 'INICIO' ? [`sessionStorage.getItem('authUser')`] : []),
    ...(pagina.lingua === 'pt' ? [`/^(en|zh)/.test(localStorage.getItem('idioma')||'')`] : []),
  ];
  if (razoes.length === 0) return '';
  return `\n    <script>try{if(${razoes.join('||')})document.getElementById('root').replaceChildren()}catch(e){}</script>`;
}

function trocar(modelo: string, procura: string | RegExp, por: string): string {
  const encontrou = typeof procura === 'string' ? modelo.includes(procura) : procura.test(modelo);
  if (!encontrou) throw new Error(`O index.html já não tem ${String(procura)}: a página não se pode gerar.`);
  // Função e não texto: um `$` no conteúdo seria lido como referência a um grupo.
  return modelo.replace(procura, () => por);
}

export function paginaCompleta(modelo: string, pagina: PaginaPublica, cabeca: string, corpo: string): string {
  const naLingua = trocar(modelo, '<html lang="pt">', `<html lang="${LANG_DA_PAGINA[pagina.lingua]}">`);
  const comCabeca = trocar(naLingua, MARCA_DA_CABECA, cabeca);
  return trocar(comCabeca, RAIZ_VAZIA, `<div id="root">${corpo}</div>${esvaziarSeNaoForParaMostrar(pagina)}`);
}

/** A casca vazia que serve todas as páginas da aplicação — e qualquer endereço que não exista. */
export function paginaDaAplicacao(modelo: string, marca: string): string {
  return trocar(
    modelo,
    MARCA_DA_CABECA,
    `<title>${escapar(marca)}</title>\n    <meta name="robots" content="noindex" />`,
  );
}

export function robotsTxt(): string {
  // Os robôs dos assistentes de IA entram como os outros (plano §4.19, D8). As páginas da
  // aplicação não se fecham aqui: um robô que não as possa abrir também não lê o `noindex`.
  return ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${SITIO}/sitemap.xml`, ''].join('\n');
}

export function sitemapXml(paginas: readonly PaginaPublica[]): string {
  const linhas = paginas.map(
    (p) => `  <url><loc>${enderecoCompleto(p.caminho)}</loc><lastmod>${p.revistaEm}</lastmod></url>`,
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...linhas,
    '</urlset>',
    '',
  ].join('\n');
}
