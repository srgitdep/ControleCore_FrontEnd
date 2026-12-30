import { paginaPermitida } from '@/router/permissaoDaPagina';
import { ROTA_POR_TIPO, type ResultadoPesquisa } from '../types/pesquisa.types';

const PDV = '/vendas';

/**
 * Para onde vai um resultado da pesquisa global, ou `null` se a pessoa não abre essa página
 * (e então o resultado não se mostra).
 *
 * ## Porque depende da permissão e da página actual
 *
 * Todos os produtos levavam a `/stock`. Um Operador de Caixa não a abre: via «Sem permissão»,
 * era mandado para `/` e de volta ao PDV, que se montava de novo a meio de uma venda.
 *
 * Quem está no PDV quer vender o produto, seja qual for o cargo: fica no PDV, com o produto
 * procurado na grelha (`?procurar=`, lido pela `POSPage`). O mesmo para quem só abre o PDV.
 */
export function destinoDoResultado(
  resultado: ResultadoPesquisa,
  caminhoActual: string,
  temPermissao: (permissao: string) => boolean,
): string | null {
  const rota = ROTA_POR_TIPO[resultado.tipo];
  const abreASeccao = paginaPermitida(rota.split('?')[0], temPermissao);

  if (resultado.tipo === 'PRODUTO' && paginaPermitida(PDV, temPermissao)) {
    if (caminhoActual === PDV || !abreASeccao) {
      return `${PDV}?${new URLSearchParams({ procurar: resultado.titulo })}`;
    }
  }

  return abreASeccao ? rota : null;
}
