import { api } from '@/shared/config';
import type {
  CamposDaProcura,
  CanalComercial,
  EstadoProcura,
  PedidoProcuraRegistado,
} from '@/features/pedidos-cliente/api/pedidosCliente.api';
import type { MotivoCrm } from './motivos.api';
import { limparParamsProcura, type QuantidadePorUnidade } from '../domain/procura';

export type DisponibilidadeEstado = 'DISPONIVEL' | 'SEM_STOCK' | 'DESCONHECIDA';

export type CausaProcura = Pick<MotivoCrm, 'id' | 'codigo' | 'nome' | 'sistema' | 'tipo'>;

export interface LojaProcura {
  id: string;
  nome: string;
}

/** Uma linha de `GET /crm/procura` (e o retorno de `PATCH /crm/procura/:id` e `POST .../cliente`). */
export interface PedidoProcura {
  id: string;
  nomeProduto: string;
  produto: { id: string; nome: string; unidadeMedida: string } | null;
  quantidade: number;
  unidade: string;
  canal: CanalComercial;
  estado: EstadoProcura;
  causa: CausaProcura | null;
  avisarQuandoDisponivel: boolean;
  cliente: { id: string; nome: string | null; telefone: string | null } | null;
  loja: LojaProcura;
  operador: { id: string; nome: string } | null;
  observacao: string | null;
  stockObservado: number | null;
  duplicadoDe: { id: string; nomeProduto: string; createdAt: string } | null;
  resolvidoEm: string | null;
  resolvidoPor: { id: string; nome: string } | null;
  versao: number;
  createdAt: string;
  disponibilidade: {
    estado: DisponibilidadeEstado;
    stock: number | null;
  };
}

export interface ListaProcuraResposta {
  data: PedidoProcura[];
  total: number;
  page: number;
  lastPage: number;
}

export interface TotalProcura {
  pedidos: number;
  quantidades: QuantidadePorUnidade[];
}

/** O retorno de `GET /crm/procura/resumo`. Os duplicados ficam fora da procura insatisfeita e recuperada. */
export interface ResumoProcura {
  insatisfeita: TotalProcura & {
    abertos: number;
    perdidos: number;
  };
  recuperada: TotalProcura;
  duplicados: number;
  porCausa: Array<{
    causa: CausaProcura | null;
    pedidos: number;
    quantidades: QuantidadePorUnidade[];
  }>;
  porArtigo: Array<{
    produtoId: string | null;
    nome: string;
    pedidos: number;
    quantidades: QuantidadePorUnidade[];
  }>;
}

export interface FiltroResumoProcura {
  lojaId?: string;
  canal?: CanalComercial;
  desde?: string;
  ate?: string;
}

export interface FiltroProcura extends FiltroResumoProcura {
  estado?: EstadoProcura;
  causaId?: string;
  clienteId?: string;
  pesquisa?: string;
  page?: number;
  limit?: number;
}

export interface RegistarProcuraCrmDto extends CamposDaProcura {
  lojaId: string;
  canal?: CanalComercial;
}

export interface AlterarEstadoProcuraDto {
  estado: EstadoProcura;
  versao: number;
  causaId?: string;
  duplicadoDeId?: string;
}

export interface AssociarClienteProcuraDto {
  clienteId: string;
  substituir?: boolean;
}

export const listarProcura = async (filtro: FiltroProcura = {}): Promise<ListaProcuraResposta> => {
  const { data } = await api.get<ListaProcuraResposta>('/crm/procura', {
    params: limparParamsProcura(filtro as Record<string, unknown>),
  });
  return data;
};

export const obterResumoProcura = async (
  filtro: FiltroResumoProcura = {},
): Promise<ResumoProcura> => {
  const { data } = await api.get<ResumoProcura>('/crm/procura/resumo', {
    params: limparParamsProcura(filtro as Record<string, unknown>),
  });
  return data;
};

export const listarLojasProcura = async (): Promise<LojaProcura[]> => {
  const { data } = await api.get<LojaProcura[]>('/crm/procura/lojas');
  return data;
};

export const registarProcuraCrm = async (
  payload: RegistarProcuraCrmDto,
): Promise<PedidoProcuraRegistado> => {
  const { data } = await api.post<PedidoProcuraRegistado>('/crm/procura', payload);
  return data;
};

export const alterarEstadoProcura = async (
  id: string,
  payload: AlterarEstadoProcuraDto,
): Promise<PedidoProcura> => {
  const { data } = await api.patch<PedidoProcura>(`/crm/procura/${id}`, payload);
  return data;
};

export const associarClienteProcura = async (
  id: string,
  payload: AssociarClienteProcuraDto,
): Promise<PedidoProcura> => {
  const { data } = await api.post<PedidoProcura>(`/crm/procura/${id}/cliente`, payload);
  return data;
};
