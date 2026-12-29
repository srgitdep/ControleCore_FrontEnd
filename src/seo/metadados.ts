import type { TFunction } from 'i18next';

import { PLANOS } from '@/features/landing/precos.dados';
import { formatMoedaInteira } from '@/shared/utils/formatMoeda';
import type { PaginaPublica } from './paginas';

/** O título, a descrição e o nome curto de uma página pública, na língua activa. */
export function textosDaPagina(pagina: PaginaPublica, t: TFunction) {
  const chave = `METADADOS.PAGINAS.${pagina.chave}` as const;
  // O preço sai da tabela: escrito à mão, ficava errado na primeira vez que ela mudasse.
  const desde = formatMoedaInteira(Math.min(...PLANOS.map((p) => p.mensal)));
  return {
    nome: t(`${chave}.NOME`, { ns: 'site' }),
    titulo: t(`${chave}.TITULO`, { ns: 'site' }),
    descricao: t(`${chave}.DESCRICAO`, { ns: 'site', desde }),
  };
}
