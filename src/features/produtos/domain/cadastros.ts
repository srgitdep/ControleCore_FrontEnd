/**
 * As regras do diálogo «Imprimir cadastros»: que filtro se pede ao servidor e que produtos
 * vão para o papel. Sem React, para se poderem testar.
 */

/** `qualquer` é «sem filtro de data», e por isso obriga a escolher uma categoria. */
export type ModoPeriodo = 'hoje' | 'intervalo' | 'qualquer';

export interface EscolhaDeCadastros {
  modo: ModoPeriodo;
  /** `AAAA-MM-DD`; só contam no modo `intervalo`. */
  de: string;
  ate: string;
  categoriaId: string;
  armazemId: string;
}

export interface FiltroDeCadastros {
  registadoDe?: string;
  registadoAte?: string;
  categoryId?: string;
  armazemId?: string;
}

export type FaltaNoFiltro = 'datas' | 'ordem' | 'categoria';

/**
 * Quantos produtos se mostram para escolher à mão. Até aqui, os marcados ou os desmarcados
 * são sempre 100 ou menos — o que o servidor aceita. Acima disto imprimem-se todos.
 */
export const LIMITE_DE_ESCOLHA = 200;

/**
 * O filtro a pedir, ou o que falta para o haver. Nunca devolve um filtro sem período nem
 * categoria: seria imprimir o inventário inteiro. O armazém sozinho não chega, pela mesma
 * razão. O servidor recusa o mesmo.
 */
export function filtroDeCadastros(
  escolha: EscolhaDeCadastros,
  hoje: string,
): { filtro: FiltroDeCadastros } | { falta: FaltaNoFiltro } {
  const { modo, de, ate, categoriaId, armazemId } = escolha;
  const comum = {
    ...(categoriaId ? { categoryId: categoriaId } : {}),
    ...(armazemId ? { armazemId } : {}),
  };

  if (modo === 'hoje') return { filtro: { registadoDe: hoje, registadoAte: hoje, ...comum } };
  if (modo === 'intervalo') {
    if (!de || !ate) return { falta: 'datas' };
    if (de > ate) return { falta: 'ordem' };
    return { filtro: { registadoDe: de, registadoAte: ate, ...comum } };
  }
  return categoriaId ? { filtro: comum } : { falta: 'categoria' };
}

/**
 * A escolha feita à mão como filtro: os marcados ou os desmarcados, os que forem menos. Tudo
 * marcado não acrescenta filtro nenhum.
 */
export function filtroDaEscolha(
  ids: readonly string[],
  desmarcados: ReadonlySet<string>,
): { ids?: string[]; excluir?: string[] } {
  const fora = ids.filter((id) => desmarcados.has(id));
  if (fora.length === 0) return {};
  const dentro = ids.filter((id) => !desmarcados.has(id));
  return dentro.length <= fora.length ? { ids: dentro } : { excluir: fora };
}

/** A quantidade de um produto nos `stocks` recebidos (todos, ou só os do armazém filtrado). */
export function quantidadeTotal(stocks?: ReadonlyArray<{ currentQuantity: number }>): number {
  return (stocks ?? []).reduce((soma, s) => soma + (s.currentQuantity ?? 0), 0);
}
