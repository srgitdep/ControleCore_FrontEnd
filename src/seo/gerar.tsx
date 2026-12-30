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

import i18n, { mudarIdioma, type Idioma } from '@/i18n';
import type ptSite from '@/locales/pt/site.json';
import { ControloDeStockPage } from '@/pages/ControloDeStockPage';
import { LandingPage } from '@/pages/LandingPage';
import { PerguntasFrequentesPage } from '@/pages/PerguntasFrequentesPage';
import { PrecosPage } from '@/pages/PrecosPage';
import { PrivacidadePage } from '@/pages/PrivacidadePage';
import { SoftwareParaLojasPage } from '@/pages/SoftwareParaLojasPage';
import { TermosPage } from '@/pages/TermosPage';

import { dadosEstruturados } from './dadosEstruturados';
import { cabecaDaPagina, paginaCompleta, paginaDaAplicacao, robotsTxt, sitemapXml } from './html';
import { textosDaPagina } from './metadados';
import { PAGINAS_PUBLICAS, ficheiroDaPagina, versoesDaPagina, type ChaveDePagina } from './paginas';
import { verificarFicheiros } from './verificar';

/** `Record`: uma página nova na lista sem componente aqui não compila. */
const COMPONENTE: Record<ChaveDePagina, () => ReactElement> = {
  INICIO: () => <LandingPage />,
  PRECOS: () => <PrecosPage />,
  SOFTWARE_PARA_LOJAS: () => <SoftwareParaLojasPage />,
  CONTROLO_DE_STOCK: () => <ControloDeStockPage />,
  PERGUNTAS_FREQUENTES: () => <PerguntasFrequentesPage />,
  TERMOS: () => <TermosPage />,
  PRIVACIDADE: () => <PrivacidadePage />,
};

export async function gerarFicheiros(modelo: string): Promise<Record<string, string>> {
  const textosEm = (lingua: Idioma) => i18n.getResourceBundle(lingua, 'site') as typeof ptSite;

  const ficheiros: Record<string, string> = {
    'app.html': paginaDaAplicacao(modelo, textosEm('pt').MARCA.NOME),
    'robots.txt': robotsTxt(),
    'sitemap.xml': sitemapXml(PAGINAS_PUBLICAS),
  };

  for (const pagina of PAGINAS_PUBLICAS) {
    // Uma de cada vez: o texto sai na língua que estiver activa.
    await mudarIdioma(pagina.lingua);
    const copy = textosEm(pagina.lingua);
    const inicio = versoesDaPagina('INICIO').find((p) => p.lingua === pagina.lingua)!;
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
        descricao: textosDaPagina(inicio, i18n.t).descricao,
        nomeDoPlano: (codigo) => i18n.t(`plano.${codigo}.nome`, { ns: 'precos' }),
      }),
    });
    ficheiros[ficheiroDaPagina(pagina.caminho)] = paginaCompleta(modelo, pagina, cabeca, corpo);
  }

  const erros = verificarFicheiros(ficheiros, PAGINAS_PUBLICAS);
  if (erros.length > 0) throw new Error(`As páginas públicas não estão em condições:\n- ${erros.join('\n- ')}`);
  return ficheiros;
}
