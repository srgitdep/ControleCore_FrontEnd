import { api } from '@/shared/config';
import type { CategoriaDespesa, GrupoDespesa } from './despesasLoja.api';

/**
 * A rentabilidade de cada loja num período de meses — `GET /finance/rentabilidade-lojas`.
 * Os tipos espelham `src/modules/financeiro/domain/rentabilidade-lojas.ts` no backend.
 *
 * Todas as percentagens são sobre as **vendas líquidas** (sem IVA nem taxas de entrega), e
 * vêm a `null` quando a loja não vendeu nada no período.
 */

export type OrigemCusto = 'LANCAMENTOS' | 'RH';

export interface LinhaCusto {
  categoria: CategoriaDespesa;
  grupo: GrupoDespesa;
  /** `RH` = calculado dos recibos de vencimento; `LANCAMENTOS` = despesas lançadas. */
  origem: OrigemCusto;
  total: number;
}

export interface GrupoCusto {
  grupo: GrupoDespesa;
  total: number;
  pesoNasVendas: number | null;
}

export type AvisoLoja = 'salarios_duplicados' | 'sem_vendas' | 'sem_custos' | 'margem_negativa';
export type AvisoGeral = 'recibos_sem_loja';

export interface StockDaLoja {
  recepcoes: number;
  transferenciasRecebidas: number;
  transferenciasEnviadas: number;
  /** O valor do stock da loja **hoje**, ao custo médio — não no fim do período. */
  valorActual: number;
  /** Recepções + recebidas − enviadas. */
  investidoNoPeriodo: number;
}

export interface RentabilidadeLoja {
  lojaId: string;
  nome: string;
  activa: boolean;
  /** 1 = a de maior resultado. */
  posicao: number;
  vendas: {
    numero: number;
    brutas: number;
    iva: number;
    liquidas: number;
    ticketMedio: number;
  };
  cmv: number;
  margemBruta: number;
  margemBrutaPct: number | null;
  outrasReceitas: { taxasEntrega: number; sobrasCaixa: number; total: number };
  custos: { total: number; porGrupo: GrupoCusto[]; porCategoria: LinhaCusto[] };
  /** O que veio dos recibos do RH — já incluído em `custos`. */
  rh: { recibos: number; salarios: number; encargos: number };
  resultado: number;
  resultadoPct: number | null;
  stock: StockDaLoja;
  avisos: AvisoLoja[];
}

export interface RentabilidadeDasLojas {
  periodo: { de: string; ate: string; meses: number };
  /** Ordenadas por resultado, da melhor para a pior. */
  lojas: RentabilidadeLoja[];
  totais: {
    vendasBrutas: number;
    vendasLiquidas: number;
    cmv: number;
    margemBruta: number;
    margemBrutaPct: number | null;
    outrasReceitas: number;
    custos: number;
    porGrupo: GrupoCusto[];
    resultado: number;
    resultadoPct: number | null;
  };
  /** Os custos sem loja (escritório, administração, recibos de quem não tem loja). */
  sede: {
    total: number;
    porGrupo: GrupoCusto[];
    porCategoria: LinhaCusto[];
    recibosSemLoja: { numero: number; total: number };
  };
  /** O resultado das lojas menos os custos da sede. */
  empresa: { resultado: number; resultadoPct: number | null };
  /** A loja com o maior resultado, entre as que venderam; `null` se nenhuma vendeu. */
  melhorLojaId: string | null;
  avisos: AvisoGeral[];
}

export const rentabilidadeLojasApi = {
  /** `de` e `ate` em `AAAA-MM`, no máximo 12 meses. */
  obter: async (de: string, ate: string) => {
    const { data } = await api.get<RentabilidadeDasLojas>('/finance/rentabilidade-lojas', {
      params: { de, ate },
    });
    return data;
  },
};
