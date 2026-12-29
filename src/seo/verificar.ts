/**
 * O que tem de ser verdade antes de publicar.
 *
 * Corre no fim da compilação (`scripts/gerar-paginas.mjs`) e fá-la falhar, na Vercel e no
 * GitHub. Um `noindex` na página inicial tira o sítio do Google sem dar erro nenhum: só se
 * descobria semanas depois, pela falta de visitas.
 */
import { enderecoCompleto, ficheiroDaPagina, type PaginaPublica } from './paginas';

/** O Google corta por volta dos 60 caracteres; o que passa disso é só o nome da marca. */
const TITULO = { min: 20, max: 70 };
const DESCRICAO = { min: 70, max: 160 };
const PALAVRAS_MINIMAS = 300;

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
    if (titulo.length < TITULO.min || titulo.length > TITULO.max) falha(`título com ${titulo.length} caracteres`);
    if (titulos.has(titulo)) falha('título repetido noutra página');
    titulos.add(titulo);

    const descricao = semEntidades(primeiro(html, /<meta name="description" content="([^"]*)"/));
    if (descricao.length < DESCRICAO.min || descricao.length > DESCRICAO.max) {
      falha(`descrição com ${descricao.length} caracteres`);
    }
    if (descricoes.has(descricao)) falha('descrição repetida noutra página');
    descricoes.add(descricao);

    if (primeiro(html, /<link rel="canonical" href="([^"]*)"/) !== enderecoCompleto(pagina.caminho)) {
      falha('endereço canónico errado');
    }

    const palavras = textoVisivel(html).split(' ').length;
    if (palavras < PALAVRAS_MINIMAS) falha(`só tem ${palavras} palavras no HTML`);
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
