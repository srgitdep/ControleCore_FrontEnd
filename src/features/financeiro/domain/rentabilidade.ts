import type { GrupoDespesa } from '../api/despesasLoja.api';
import type { GrupoCusto, LinhaCusto } from '../api/rentabilidadeLojas.api';
import { partesDaCompetencia } from './competencia';

/** O mês escolhido sozinho, ou o acumulado do ano até ele. */
export type VistaDoPeriodo = 'mes' | 'ano';

/** O intervalo a pedir ao backend (`AAAA-MM`): o mês, ou de Janeiro até ao mês. */
export function intervaloDaVista(mes: string, vista: VistaDoPeriodo): { de: string; ate: string } {
  if (vista === 'mes') return { de: mes, ate: mes };
  const [ano] = partesDaCompetencia(mes);
  return { de: `${ano}-01`, ate: mes };
}

const emCentimos = (v: number) => Math.round(v * 100);

/**
 * As três colunas de custo da tabela das lojas: pessoal e ocupação do espaço — os dois
 * maiores custos de um supermercado, os que se comparam entre lojas — e o resto junto.
 * Somado em cêntimos, como no backend, para os três baterem com o total ao cêntimo.
 */
export function colunasDeCusto(porGrupo: GrupoCusto[]) {
  let pessoal = 0;
  let ocupacao = 0;
  let outros = 0;
  for (const g of porGrupo) {
    if (g.grupo === 'PESSOAL') pessoal += emCentimos(g.total);
    else if (g.grupo === 'OCUPACAO') ocupacao += emCentimos(g.total);
    else outros += emCentimos(g.total);
  }
  return { pessoal: pessoal / 100, ocupacao: ocupacao / 100, outros: outros / 100 };
}

/**
 * A largura de cada barra, em % da barra mais comprida (0–100). Com os custos à volta de
 * 5–15% das vendas, uma escala de 0 a 100% das vendas deixaria todas as barras do mesmo
 * tamanho minúsculo; o número ao lado diz o peso real.
 */
export function largurasRelativas<T extends { total: number }>(linhas: T[]): number[] {
  const maior = Math.max(0, ...linhas.map((l) => l.total));
  return linhas.map((l) => (maior > 0 ? Math.max(0, (l.total / maior) * 100) : 0));
}

/** As linhas de custo de um grupo, da maior para a menor. */
export function categoriasDoGrupo(linhas: LinhaCusto[], grupo: GrupoDespesa): LinhaCusto[] {
  return linhas.filter((l) => l.grupo === grupo).sort((a, b) => b.total - a.total);
}
