import { describe, expect, it } from 'vitest';
import { PLANOS } from '@/features/landing/precos.dados';
import { dadosEstruturados } from './dadosEstruturados';
import { cabecaDaPagina, paginaCompleta, paginaDaAplicacao, robotsTxt, sitemapXml } from './html';
import { PAGINAS_PUBLICAS, SITIO, ficheiroDaPagina, paginaPublica } from './paginas';
import { textoVisivel, verificarFicheiros } from './verificar';

const MODELO = `<!doctype html><html lang="pt"><head><meta charset="UTF-8" />
<!--metadados--><title>ControlBusiness</title><!--/metadados--></head><body><div id="root"></div></body></html>`;

/** Um conjunto de ficheiros em condições; cada teste estraga uma coisa. */
function emCondicoes() {
  const ficheiros: Record<string, string> = {
    'app.html': paginaDaAplicacao(MODELO, 'ControlBusiness'),
    'sitemap.xml': sitemapXml(PAGINAS_PUBLICAS),
  };
  for (const p of PAGINAS_PUBLICAS) {
    const cabeca = cabecaDaPagina(p, {
      titulo: `Página de teste ${p.chave} do sítio`,
      descricao: `Descrição da página ${p.chave}, com o tamanho que o resumo do Google pede para se ler inteira.`,
      marca: 'ControlBusiness', altDaImagem: 'Painel', dados: {},
    });
    ficheiros[ficheiroDaPagina(p.caminho)] = paginaCompleta(MODELO, cabeca, `<h1>Título</h1>${'<p>palavra</p>'.repeat(320)}`);
  }
  return ficheiros;
}
const erros = (ficheiros: Record<string, string>) => verificarFicheiros(ficheiros, PAGINAS_PUBLICAS);

describe('páginas públicas', () => {
  it('só a lista é pública: a aplicação, a loja e o mercado ficam de fora', () => {
    for (const c of ['/login', '/dashboard', '/loja', '/mercado', '/landing', '/criar-conta', '/precos/outra']) {
      expect(paginaPublica(c), c).toBeUndefined();
    }
    expect(paginaPublica('/')?.chave).toBe('INICIO');
    expect(paginaPublica('/precos/')?.chave).toBe('PRECOS');
  });
});

describe('o que impede a publicação', () => {
  it('nada, quando está tudo certo', () => expect(erros(emCondicoes())).toEqual([]));

  it('🔴 `noindex` numa página pública', () => {
    const f = emCondicoes();
    f['index.html'] = f['index.html'].replace('index, follow', 'noindex');
    expect(erros(f).join()).toContain('/: tem `noindex`');
  });

  it('🔴 a aplicação sem `noindex`', () => {
    const f = emCondicoes();
    f['app.html'] = f['app.html'].replace('noindex', 'index');
    expect(erros(f).join()).toContain('app.html: falta o `noindex`');
  });

  it('uma página vazia, sem título principal ou com um bloco transparente', () => {
    const f = emCondicoes();
    f['precos/index.html'] = f['precos/index.html'].replace(/<h1>.*<\/p>/, '<p style="opacity:0">só isto</p>');
    const tudo = erros(f).join();
    expect(tudo).toContain('palavras no HTML');
    expect(tudo).toContain('0 títulos <h1>');
    expect(tudo).toContain('bloco invisível');
  });

  it('uma página por gerar, um título repetido e um mapa desactualizado', () => {
    const f = emCondicoes();
    delete f['precos/index.html'];
    f['sitemap.xml'] = sitemapXml(PAGINAS_PUBLICAS.slice(0, 1));
    expect(erros(f).join()).toContain('/precos: não foi gerada');
    expect(erros(f).join()).toContain('sitemap.xml');

    const g = emCondicoes();
    g['precos/index.html'] = g['precos/index.html'].replace(/<title>[^<]*/, `<title>${/<title>([^<]*)/.exec(g['index.html'])![1]}`);
    expect(erros(g).join()).toContain('/precos: título repetido');
  });
});

describe('o HTML', () => {
  it('escapa os textos e não deixa um `</script>` fechar os dados', () => {
    const c = cabecaDaPagina(PAGINAS_PUBLICAS[0], {
      titulo: 'A & "B" <c>', descricao: 'x', marca: 'm', altDaImagem: 'a', dados: { t: '</script><b>' },
    });
    expect(c).toContain('<title>A &amp; &quot;B&quot; &lt;c&gt;</title>');
    expect(c).not.toContain('</script><b>');
  });

  it('um `$` no texto sai tal e qual', () => {
    expect(paginaCompleta(MODELO, "<title>$& $1</title>", "<p>$' 5</p>")).toContain("<p>$' 5</p>");
  });

  it('falha se o index.html perder as marcas, em vez de publicar sem cabeça', () => {
    expect(() => paginaDaAplicacao('<html></html>', 'm')).toThrow();
  });

  it('o texto visível não conta os scripts', () => {
    expect(textoVisivel('<body><p>um <b>dois</b></p><script>tres</script></body>')).toBe('um dois');
  });

  it('o robots.txt deixa entrar todos e aponta para o mapa', () => {
    expect(robotsTxt()).toContain(`Sitemap: ${SITIO}/sitemap.xml`);
    expect(robotsTxt()).not.toMatch(/^Disallow: \/$/m);
  });
});

describe('a ficha do produto', () => {
  const ficha = JSON.stringify(dadosEstruturados(PAGINAS_PUBLICAS[1], {
    marca: 'ControlBusiness', empresa: 'SRG', email: 'a@b.c', nomeDaPagina: 'Preços', nomeDoInicio: 'Início',
    descricao: 'd', nomeDoPlano: (c) => c,
  }));

  it('tem os preços da tabela, em meticais', () => {
    for (const p of PLANOS) expect(ficha).toContain(`"name":"${p.codigo}","url":"${SITIO}/precos","price":${p.mensal},"priceCurrency":"MZN"`);
  });

  it('🔴 não inventa avaliações', () => expect(ficha).not.toMatch(/aggregateRating|"Review"/));
});
