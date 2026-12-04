import { api } from '@/shared/config';
import type { EstadoLancamento } from '../types';

/** As categorias de despesa de uma loja — as mesmas do backend (`CategoriaDespesa`). */
export const CATEGORIAS_DESPESA = [
  'RENDA',
  'ENERGIA',
  'AGUA',
  'INTERNET_TELEFONE',
  'SALARIOS',
  'SEGURANCA',
  'LIMPEZA',
  'MANUTENCAO',
  'TRANSPORTE_COMBUSTIVEL',
  'IMPOSTOS_TAXAS',
  'OUTRAS',
] as const;

export type CategoriaDespesa = (typeof CATEGORIAS_DESPESA)[number];

export interface DespesaLoja {
  id: string;
  descricao: string;
  categoria: CategoriaDespesa | null;
  /** O valor real (o que se paga). */
  valor: number;
  /** O valor da recorrente quando foi gerada; `null` numa avulsa. */
  valorPrevisto: number | null;
  estado: EstadoLancamento;
  dataVencimento: string;
  dataPagamento: string | null;
  /** Gerada por uma despesa recorrente. */
  recorrente: boolean;
}

export interface MesDeDespesasLoja {
  loja: { id: string; nome: string };
  competencia: string;
  despesas: DespesaLoja[];
  resumo: {
    total: number;
    previsto: number;
    pago: number;
    porPagar: number;
    porCategoria: { categoria: CategoriaDespesa; total: number }[];
  };
}

export interface DespesaRecorrente {
  id: string;
  lojaId: string;
  categoria: CategoriaDespesa;
  descricao: string;
  valorPrevisto: number;
  diaVencimento: number;
  activa: boolean;
}

export interface CriarDespesaAvulsaDto {
  lojaId: string;
  categoria: CategoriaDespesa;
  descricao: string;
  valor: number;
  dataVencimento: string;
}

export interface CriarDespesaRecorrenteDto {
  lojaId: string;
  categoria: CategoriaDespesa;
  descricao: string;
  valorPrevisto: number;
  diaVencimento: number;
}

export const despesasLojaApi = {
  listar: async (lojaId: string, mes: string) => {
    const { data } = await api.get<MesDeDespesasLoja>('/finance/despesas-loja', {
      params: { lojaId, mes },
    });
    return data;
  },
  criarAvulsa: async (dto: CriarDespesaAvulsaDto) => {
    const { data } = await api.post('/finance/despesas-loja', dto);
    return data;
  },
  actualizar: async (
    id: string,
    dto: Partial<Pick<CriarDespesaAvulsaDto, 'categoria' | 'descricao' | 'valor' | 'dataVencimento'>>,
  ) => {
    const { data } = await api.patch(`/finance/despesas-loja/${id}`, dto);
    return data;
  },
  listarRecorrentes: async (lojaId: string) => {
    const { data } = await api.get<DespesaRecorrente[]>('/finance/despesas-loja/recorrentes', {
      params: { lojaId },
    });
    return data;
  },
  criarRecorrente: async (dto: CriarDespesaRecorrenteDto) => {
    const { data } = await api.post<DespesaRecorrente>('/finance/despesas-loja/recorrentes', dto);
    return data;
  },
  actualizarRecorrente: async (
    id: string,
    dto: Partial<Omit<CriarDespesaRecorrenteDto, 'lojaId'>> & { activa?: boolean },
  ) => {
    const { data } = await api.patch<DespesaRecorrente>(
      `/finance/despesas-loja/recorrentes/${id}`,
      dto,
    );
    return data;
  },
  gerar: async (lojaId: string, mes: string) => {
    const { data } = await api.post<{ competencia: string; criadas: number }>(
      '/finance/despesas-loja/gerar',
      { lojaId, mes },
    );
    return data;
  },
};
