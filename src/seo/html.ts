/**
 * O HTML que sai da compilação: a cabeça de cada página pública, a `app.html`, o mapa e o
 * `robots.txt`. Só texto, sem React nem ficheiros — quem os lê e escreve é
 * `scripts/gerar-paginas.mjs`.
 */
import { SITIO, enderecoCompleto, type PaginaPublica } from './paginas';

export interface Cabeca {
  titulo: string;
  descricao: string;
  marca: string;
  /** O que diz a imagem de partilha, para quem não a vê. */
  altDaImagem: string;
  dados: unknown;
}

const IMAGEM_DE_PARTILHA = { caminho: '/partilha/controlbusiness.png', largura: 1200, altura: 630 };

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
    // Open Graph: é daqui que o WhatsApp, o Facebook e o LinkedIn tiram a imagem e o resumo.
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapar(cabeca.marca)}" />`,
    `<meta property="og:locale" content="pt_MZ" />`,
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
 * em `/` segue para o painel, e quem escolheu inglês ou mandarim não vê um relâmpago de
 * português. Corre logo a seguir ao texto, antes da primeira pintura. Um robô não tem nada
 * guardado, por isso lê sempre a página.
 */
const ESVAZIAR_SE_NAO_FOR_PARA_MOSTRAR =
  `<script>try{if((location.pathname==='/'&&sessionStorage.getItem('authUser'))||/^(en|zh)/.test(localStorage.getItem('idioma')||''))document.getElementById('root').replaceChildren()}catch(e){}</script>`;

function trocar(modelo: string, procura: string | RegExp, por: string): string {
  const encontrou = typeof procura === 'string' ? modelo.includes(procura) : procura.test(modelo);
  if (!encontrou) throw new Error(`O index.html já não tem ${String(procura)}: a página não se pode gerar.`);
  // Função e não texto: um `$` no conteúdo seria lido como referência a um grupo.
  return modelo.replace(procura, () => por);
}

export function paginaCompleta(modelo: string, cabeca: string, corpo: string): string {
  const comCabeca = trocar(modelo, MARCA_DA_CABECA, cabeca);
  return trocar(comCabeca, RAIZ_VAZIA, `<div id="root">${corpo}</div>\n    ${ESVAZIAR_SE_NAO_FOR_PARA_MOSTRAR}`);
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
