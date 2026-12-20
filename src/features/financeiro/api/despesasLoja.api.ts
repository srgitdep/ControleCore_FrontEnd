import { api } from '@/shared/config';
import type { EstadoLancamento } from '../types';

/**
 * As categorias de despesa de uma loja, arrumadas pelo grupo a que pertencem — as mesmas
 * do backend (`CategoriaDespesa` e `GRUPO_DE` em `financeiro/domain/despesas-loja.ts`).
 * Os grupos são as colunas da rentabilidade das lojas: pessoal, ocupação do espaço,
 * funcionamento, comercial, administração e perdas.
 */
export const CATEGORIAS_POR_GRUPO = {
  PESSOAL: ['SALARIOS', 'ENCARGOS_SOCIAIS', 'SUBSIDIOS_BENEFICIOS', 'FORMACAO_FARDAMENTO'],
  OCUPACAO: ['RENDA', 'CONDOMINIO_ESPACO', 'ENERGIA', 'AGUA', 'GERADOR_COMBUSTIVEL'],
  FUNCIONAMENTO: [
    'INTERNET_TELEFONE',
    'SISTEMAS_SOFTWARE',
    'SEGURANCA',
    'LIMPEZA',
    'CONTROLO_PRAGAS',
    'RECOLHA_LIXO',
    'MANUTENCAO',
    'EMBALAGENS_CONSUMIVEIS',
    'TRANSPORTE_COMBUSTIVEL',
  ],
  COMERCIAL: ['MARKETING_PUBLICIDADE', 'COMISSOES_PAGAMENTO'],
  ADMINISTRACAO: [
    'SEGUROS',
    'IMPOSTOS_TAXAS',
    'SERVICOS_PROFISSIONAIS',
    'ENCARGOS_BANCARIOS',
    'AMORTIZACOES',
  ],
  PERDAS: ['QUEBRAS_PERDAS'],
  OUTRAS: ['OUTRAS'],
} as const;

export type GrupoDespesa = keyof typeof CATEGORIAS_POR_GRUPO;
export type CategoriaDespesa = (typeof CATEGORIAS_POR_GRUPO)[GrupoDespesa][number];

export const GRUPOS_DESPESA = Object.keys(CATEGORIAS_POR_GRUPO) as GrupoDespesa[];

/** Todas as categorias, pela ordem dos grupos. */
export const CATEGORIAS_DESPESA: readonly CategoriaDespesa[] = GRUPOS_DESPESA.flatMap(
  (g) => CATEGORIAS_POR_GRUPO[g],
);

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
