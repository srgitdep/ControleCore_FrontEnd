import { describe, expect, it } from 'vitest';
import { PLANOS } from '@/features/landing/precos.dados';
import { dadosEstruturados } from './dadosEstruturados';
import { cabecaDaPagina, paginaCompleta, paginaDaAplicacao, robotsTxt, sitemapXml } from './html';
import { PAGINAS_PUBLICAS, SITIO, caminhoNaLingua, ficheiroDaPagina, paginaPublica } from './paginas';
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
      titulo: `Página de teste ${p.chave} do sítio (${p.lingua})`,
      descricao: `Descrição da página ${p.chave} em ${p.lingua}, com o tamanho que o resumo do Google pede para se ler inteira.`,
      marca: 'ControlBusiness', altDaImagem: 'Painel', dados: {},
    });
    ficheiros[ficheiroDaPagina(p.caminho)] = paginaCompleta(MODELO, p, cabeca, `<h1>Título</h1>${(p.lingua === 'zh' ? '<p>库存</p>' : '<p>palavra</p>').repeat(320)}`);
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

  it('a página inicial e os preços têm um endereço por língua; as outras só o português', () => {
    const em = (l: string) => PAGINAS_PUBLICAS.filter((p) => p.lingua === l).map((p) => p.caminho);
    expect(em('en')).toEqual(['/en', '/en/pricing']);
    expect(em('zh')).toEqual(['/zh', '/zh/pricing']);
    expect(em('pt')).toEqual([
      '/', '/precos', '/software-para-supermercados-e-lojas', '/controlo-de-stock', '/perguntas-frequentes', '/termos', '/privacidade',
    ]);
  });

  it('uma ligação passa para a língua pedida, com a secção; o que não tem versão fica como está', () => {
    expect(caminhoNaLingua('/#modulos', 'en')).toBe('/en#modulos');
    expect(caminhoNaLingua('/en/pricing', 'zh')).toBe('/zh/pricing');
    expect(caminhoNaLingua('/zh?ref=a#mayra', 'pt')).toBe('/?ref=a#mayra');
    for (const c of ['/termos', '/login', '/loja', '#comecar']) expect(caminhoNaLingua(c, 'en'), c).toBe(c);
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

  it('🔴 uma versão que não aponta para as outras, ou com a língua errada', () => {
    const f = emCondicoes();
    f['en/index.html'] = f['en/index.html'].replace(/<link rel="alternate" hreflang="zh-Hans"[^>]*>/, '');
    f['zh/index.html'] = f['zh/index.html'].replace('lang="zh-CN"', 'lang="pt"');
    expect(erros(f)).toEqual([
      '/en: as versões noutras línguas não estão ligadas entre si',
      '/zh: `lang` errado',
    ]);
  });

  it('uma página chinesa que saiu noutra língua', () => {
    const f = emCondicoes();
    f['zh/index.html'] = f['zh/index.html'].replaceAll('库存', 'stock');
    expect(erros(f).join()).toContain('/zh: só tem 0 caracteres chineses');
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
  it('as três versões apontam umas para as outras, e o português é o que sobra para os outros', () => {
    const f = emCondicoes();
    const ligacoes = (n: string) => [...f[n].matchAll(/hreflang="([^"]*)" href="([^"]*)"/g)].map((m) => [m[1], m[2]]);
    const esperado = [['pt', `${SITIO}/`], ['en', `${SITIO}/en`], ['zh-Hans', `${SITIO}/zh`], ['x-default', `${SITIO}/`]];
    for (const n of ['index.html', 'en/index.html', 'zh/index.html']) expect(ligacoes(n), n).toEqual(esperado);
    expect(ligacoes('termos/index.html')).toEqual([]);
  });

  it('🔴 um endereço traduzido nunca se esvazia por causa da língua guardada', () => {
    const f = emCondicoes();
    expect(f['precos/index.html']).toContain("localStorage.getItem('idioma')");
    for (const n of ['en/index.html', 'zh/index.html', 'en/pricing/index.html']) {
      expect(f[n], n).not.toContain('localStorage');
    }
    expect(f['en/index.html']).toContain('authUser');
  });

  it('escapa os textos e não deixa um `</script>` fechar os dados', () => {
    const c = cabecaDaPagina(PAGINAS_PUBLICAS[0], {
      titulo: 'A & "B" <c>', descricao: 'x', marca: 'm', altDaImagem: 'a', dados: { t: '</script><b>' },
    });
    expect(c).toContain('<title>A &amp; &quot;B&quot; &lt;c&gt;</title>');
    expect(c).not.toContain('</script><b>');
  });

  it('um `$` no texto sai tal e qual', () => {
    expect(paginaCompleta(MODELO, PAGINAS_PUBLICAS[0], "<title>$& $1</title>", "<p>$' 5</p>")).toContain("<p>$' 5</p>");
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
  const ficha = JSON.stringify(dadosEstruturados(paginaPublica('/precos')!, {
    marca: 'ControlBusiness', nomeDaPagina: 'Preços', nomeDoInicio: 'Início',
    descricao: 'd', nomeDoPlano: (c) => c,
  }));

  it('tem os preços da tabela, em meticais', () => {
    for (const p of PLANOS) expect(ficha).toContain(`"name":"${p.codigo}","url":"${SITIO}/precos","price":${p.mensal},"priceCurrency":"MZN"`);
  });

  it('🔴 não inventa avaliações', () => expect(ficha).not.toMatch(/aggregateRating|"Review"/));
});
