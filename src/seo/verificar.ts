/**
 * O que tem de ser verdade antes de publicar.
 *
 * Corre no fim da compilação (`scripts/gerar-paginas.mjs`) e fá-la falhar, na Vercel e no
 * GitHub. Um `noindex` na página inicial tira o sítio do Google sem dar erro nenhum: só se
 * descobria semanas depois, pela falta de visitas.
 */
import { LANG_DA_PAGINA } from '@/i18n';
import { HREFLANG } from './html';
import { enderecoCompleto, ficheiroDaPagina, versoesDaPagina, type PaginaPublica } from './paginas';

/** O Google corta por volta dos 60 caracteres; o que passa disso é só o nome da marca. */
const TITULO = { min: 20, max: 70 };
const DESCRICAO = { min: 70, max: 160 };
const PALAVRAS_MINIMAS = 300;
/** O chinês não separa palavras: contam-se os caracteres. Uma palavra são perto de dois. */
const CARACTERES_CHINESES_MINIMOS = 600;

const HAN = /\p{Script=Han}/gu;
/** Um carácter chinês ocupa o lugar de dois na lista de resultados. */
const largura = (texto: string) => texto.length + contar(texto, HAN);

const contar = (html: string, padrao: RegExp) => (html.match(padrao) ?? []).length;
const primeiro = (html: string, padrao: RegExp) => padrao.exec(html)?.[1] ?? '';
const semEntidades = (t: string) =>
  t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** O texto que uma pessoa lê: sem etiquetas, estilos nem scripts. */
export function textoVisivel(html: string): string {
  const corpo = /<body[\s\S]*<\/body>/.exec(html)?.[0] ?? '';
  return corpo
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function verificarFicheiros(
  ficheiros: Record<string, string>,
  paginas: readonly PaginaPublica[],
): string[] {
  const erros: string[] = [];
  const titulos = new Set<string>();
  const descricoes = new Set<string>();

  for (const pagina of paginas) {
    const html = ficheiros[ficheiroDaPagina(pagina.caminho)] ?? '';
    const falha = (motivo: string) => erros.push(`${pagina.caminho}: ${motivo}`);
    if (!html) {
      falha('não foi gerada');
      continue;
    }

    if (/noindex/i.test(html)) falha('tem `noindex` — desaparecia do Google');
    if (contar(html, /<h1[\s>]/g) !== 1) falha(`tem ${contar(html, /<h1[\s>]/g)} títulos <h1>, e tem de ter um`);

    const titulo = semEntidades(primeiro(html, /<title>([^<]*)<\/title>/));
    if (largura(titulo) < TITULO.min || largura(titulo) > TITULO.max) falha(`título com ${largura(titulo)} caracteres`);
    if (titulos.has(titulo)) falha('título repetido noutra página');
    titulos.add(titulo);

    const descricao = semEntidades(primeiro(html, /<meta name="description" content="([^"]*)"/));
    if (largura(descricao) < DESCRICAO.min || largura(descricao) > DESCRICAO.max) {
      falha(`descrição com ${largura(descricao)} caracteres`);
    }
    if (descricoes.has(descricao)) falha('descrição repetida noutra página');
    descricoes.add(descricao);

    if (primeiro(html, /<link rel="canonical" href="([^"]*)"/) !== enderecoCompleto(pagina.caminho)) {
      falha('endereço canónico errado');
    }

    if (primeiro(html, /<html lang="([^"]*)"/) !== LANG_DA_PAGINA[pagina.lingua]) falha('`lang` errado');
    const versoes = versoesDaPagina(pagina.chave);
    const ligadas = [...html.matchAll(/hreflang="([^"]*)" href="([^"]*)"/g)].map((m) => `${m[1]} ${m[2]}`);
    const porLigar = versoes.length < 2 ? [] : [
      ...versoes.map((v) => `${HREFLANG[v.lingua]} ${enderecoCompleto(v.caminho)}`),
      ...versoes.filter((v) => v.lingua === 'pt').map((v) => `x-default ${enderecoCompleto(v.caminho)}`),
    ];
    if (ligadas.join() !== porLigar.join()) falha('as versões noutras línguas não estão ligadas entre si');

    const texto = textoVisivel(html);
    if (pagina.lingua === 'zh') {
      const caracteres = contar(texto, HAN);
      if (caracteres < CARACTERES_CHINESES_MINIMOS) falha(`só tem ${caracteres} caracteres chineses no HTML`);
    } else {
      const palavras = texto.split(' ').length;
      if (palavras < PALAVRAS_MINIMAS) falha(`só tem ${palavras} palavras no HTML`);
    }
    // As animações de entrada começam transparentes: sem JavaScript, ficavam assim.
    if (/opacity:\s*0[;"]/.test(html)) falha('tem um bloco invisível (`opacity: 0`)');
  }

  const app = ficheiros['app.html'] ?? '';
  if (!/<meta name="robots" content="noindex" \/>/.test(app)) {
    erros.push('app.html: falta o `noindex` — o painel e o carrinho podiam ir parar ao Google');
  }
  if (!app.includes('<div id="root"></div>')) erros.push('app.html: devia estar vazia');

  const mapa = [...(ficheiros['sitemap.xml'] ?? '').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  const esperado = paginas.map((p) => enderecoCompleto(p.caminho));
  if (mapa.join() !== esperado.join()) erros.push('sitemap.xml: não corresponde à lista de páginas públicas');

  return erros;
}
