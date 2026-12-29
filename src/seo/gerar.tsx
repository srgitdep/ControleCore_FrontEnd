/**
 * A entrada que corre em Node, no fim da compilação: desenha cada página pública e devolve os
 * ficheiros a publicar. Não entra no que o browser descarrega.
 *
 * ## Porquê
 *
 * O sítio é uma aplicação de página única: o HTML chegava vazio e só o browser o preenchia. Os
 * robôs do ChatGPT, do Claude e do Perplexity não executam JavaScript, e viam só o título.
 */
import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import i18n, { mudarIdioma } from '@/i18n';
import type ptSite from '@/locales/pt/site.json';
import { LandingPage } from '@/pages/LandingPage';
import { PrecosPage } from '@/pages/PrecosPage';
import { PrivacidadePage } from '@/pages/PrivacidadePage';
import { TermosPage } from '@/pages/TermosPage';

import { dadosEstruturados } from './dadosEstruturados';
import { cabecaDaPagina, paginaCompleta, paginaDaAplicacao, robotsTxt, sitemapXml } from './html';
import { textosDaPagina } from './metadados';
import { PAGINAS_PUBLICAS, ficheiroDaPagina, type ChaveDePagina } from './paginas';
import { verificarFicheiros } from './verificar';

/** `Record`: uma página nova na lista sem componente aqui não compila. */
const COMPONENTE: Record<ChaveDePagina, () => ReactElement> = {
  INICIO: () => <LandingPage />,
  PRECOS: () => <PrecosPage />,
  TERMOS: () => <TermosPage />,
  PRIVACIDADE: () => <PrivacidadePage />,
};

export async function gerarFicheiros(modelo: string): Promise<Record<string, string>> {
  await mudarIdioma('pt');
  const copy = i18n.getResourceBundle('pt', 'site') as typeof ptSite;

  const ficheiros: Record<string, string> = {
    'app.html': paginaDaAplicacao(modelo, copy.MARCA.NOME),
    'robots.txt': robotsTxt(),
    'sitemap.xml': sitemapXml(PAGINAS_PUBLICAS),
  };

  for (const pagina of PAGINAS_PUBLICAS) {
    const { titulo, descricao, nome } = textosDaPagina(pagina, i18n.t);
    const corpo = renderToString(
      <MemoryRouter initialEntries={[pagina.caminho]}>{COMPONENTE[pagina.chave]()}</MemoryRouter>,
    );
    const cabeca = cabecaDaPagina(pagina, {
      titulo,
      descricao,
      marca: copy.MARCA.NOME,
      altDaImagem: copy.METADADOS.ALT_PARTILHA,
      dados: dadosEstruturados(pagina, {
        marca: copy.MARCA.NOME,
        nomeDaPagina: nome,
        nomeDoInicio: copy.METADADOS.PAGINAS.INICIO.NOME,
        descricao: textosDaPagina(PAGINAS_PUBLICAS[0], i18n.t).descricao,
        nomeDoPlano: (codigo) => i18n.t(`plano.${codigo}.nome`, { ns: 'precos' }),
      }),
    });
    ficheiros[ficheiroDaPagina(pagina.caminho)] = paginaCompleta(modelo, cabeca, corpo);
  }

  const erros = verificarFicheiros(ficheiros, PAGINAS_PUBLICAS);
  if (erros.length > 0) throw new Error(`As páginas públicas não estão em condições:\n- ${erros.join('\n- ')}`);
  return ficheiros;
}
