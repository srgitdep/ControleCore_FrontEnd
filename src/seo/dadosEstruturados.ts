/**
 * A ficha do produto que os motores lêem (JSON-LD, vocabulário schema.org).
 *
 * Só leva o que é verdade e se pode mostrar na página. Não há `aggregateRating` nem `review`:
 * não existem avaliações, e inventá-las é a mesma falta que os selos de certificação que se
 * tiraram do sítio (ver `useCopy.ts`) — além de dar direito a penalização do Google.
 */
import { PLANOS, type Plano } from '@/features/landing/precos.dados';
import { EMPRESA } from '@/shared/config/empresa';
import { SITIO, caminhoNaLingua, enderecoCompleto, type PaginaPublica } from './paginas';

export interface TextosDaFicha {
  marca: string;
  nomeDaPagina: string;
  nomeDoInicio: string;
  descricao: string;
  nomeDoPlano: (codigo: Plano['codigo']) => string;
}

const ID_DA_EMPRESA = `${SITIO}/#empresa`;
const ID_DO_SITIO = `${SITIO}/#sitio`;
const ID_DO_PRODUTO = `${SITIO}/#produto`;

export function dadosEstruturados(pagina: PaginaPublica, textos: TextosDaFicha) {
  // A empresa e o sítio são os mesmos em todas as línguas; o que se lê sobre o produto, não.
  const inicio = enderecoCompleto(caminhoNaLingua('/', pagina.lingua));
  const precos = enderecoCompleto(caminhoNaLingua('/precos', pagina.lingua));

  const empresa = {
    '@type': 'Organization',
    '@id': ID_DA_EMPRESA,
    name: EMPRESA.NOME_LEGAL,
    legalName: EMPRESA.NOME_LEGAL,
    taxID: EMPRESA.NUIT,
    url: enderecoCompleto('/'),
    logo: enderecoCompleto('/partilha/logotipo.png'),
    email: EMPRESA.EMAIL,
    telephone: EMPRESA.TELEFONES.map((t) => t.ligar),
    brand: { '@type': 'Brand', name: textos.marca },
    address: { '@type': 'PostalAddress', addressLocality: 'Maputo', addressCountry: 'MZ' },
  };

  const sitio = {
    '@type': 'WebSite',
    '@id': ID_DO_SITIO,
    name: textos.marca,
    url: enderecoCompleto('/'),
    inLanguage: ['pt-MZ', 'en', 'zh-Hans'],
    publisher: { '@id': ID_DA_EMPRESA },
  };

  const produto = {
    '@type': 'SoftwareApplication',
    '@id': ID_DO_PRODUTO,
    name: textos.marca,
    description: textos.descricao,
    url: inicio,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    publisher: { '@id': ID_DA_EMPRESA },
    offers: PLANOS.map((plano) => ({
      '@type': 'Offer',
      name: textos.nomeDoPlano(plano.codigo),
      url: precos,
      price: plano.mensal,
      priceCurrency: 'MZN',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: plano.mensal,
        priceCurrency: 'MZN',
        // UN/CEFACT: `MON` é «mês». O preço é por mês e acresce IVA, como se lê na página.
        unitCode: 'MON',
        valueAddedTaxIncluded: false,
      },
    })),
  };

  const caminho = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: textos.nomeDoInicio, item: inicio },
      { '@type': 'ListItem', position: 2, name: textos.nomeDaPagina, item: enderecoCompleto(pagina.caminho) },
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [empresa, sitio, produto, ...(pagina.chave === 'INICIO' ? [] : [caminho])],
  };
}
