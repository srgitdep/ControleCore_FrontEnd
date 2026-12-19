import { api } from '@/shared/config';

/** Para que serve um motivo do catálogo comercial (plano §4.17). */
export type TipoMotivoCrm = 'PERDA' | 'ESPERA' | 'PROCURA';

export const TIPOS_MOTIVO: TipoMotivoCrm[] = ['PERDA', 'ESPERA', 'PROCURA'];

/** Uma linha de `crm_motivos`, tal como `GET /crm/motivos` a devolve. */
export interface MotivoCrm {
  id: string;
  empresaId: string;
  tipo: TipoMotivoCrm;
  /** Estável. Num motivo inicial, é a chave da tradução (`crm:motivos.<tipo>.<codigo>`). */
  codigo: string;
  /** Nome dado pela empresa. Nulo num motivo inicial = o nome traduzido. */
  nome: string | null;
  sistema: boolean;
  activo: boolean;
  ordem: number;
  createdAt: string;
  updatedAt: string;
}

export interface FiltroMotivos {
  tipo?: TipoMotivoCrm;
  /** Os desactivados também — para as definições, não para a escolha. */
  incluirInactivos?: boolean;
}

export interface AlteracaoMotivo {
  id: string;
  /** Num motivo inicial, vazio ou nulo volta ao nome traduzido. */
  nome?: string | null;
  activo?: boolean;
  ordem?: number;
}

export const listarMotivos = async (filtro: FiltroMotivos = {}): Promise<MotivoCrm[]> => {
  const { data } = await api.get<MotivoCrm[]>('/crm/motivos', {
    params: {
      ...(filtro.tipo ? { tipo: filtro.tipo } : {}),
      ...(filtro.incluirInactivos ? { incluirInactivos: 'true' } : {}),
    },
  });
  return data;
};

export const criarMotivo = async (dados: { tipo: TipoMotivoCrm; nome: string }): Promise<MotivoCrm> => {
  const { data } = await api.post<MotivoCrm>('/crm/motivos', dados);
  return data;
};

export const actualizarMotivo = async ({ id, ...dados }: AlteracaoMotivo): Promise<MotivoCrm> => {
  const { data } = await api.patch<MotivoCrm>(`/crm/motivos/${id}`, dados);
  return data;
};
