import { api } from '@/shared/config';

/** Por onde chegou um pedido de procura (o `CanalComercial` do servidor). */
export type CanalComercial =
  | 'BALCAO'
  | 'TELEFONE'
  | 'WHATSAPP'
  | 'EMAIL'
  | 'ONLINE'
  | 'REDES_SOCIAIS'
  | 'INDICACAO'
  | 'CAMPANHA'
  | 'VISITA'
  | 'OUTRO';

export const CANAIS_COMERCIAIS: CanalComercial[] = [
  'BALCAO',
  'TELEFONE',
  'WHATSAPP',
  'EMAIL',
  'ONLINE',
  'REDES_SOCIAIS',
  'INDICACAO',
  'CAMPANHA',
  'VISITA',
  'OUTRO',
];

export type EstadoProcura = 'ABERTO' | 'RECUPERADO' | 'PERDIDO' | 'DUPLICADO';

/**
 * O que se regista de um pedido de procura, no POS ou no CRM (plano §4.17, F2.3). Basta
 * o nome **ou** o artigo do catálogo. Sem causa, o servidor sugere uma pelo stock da loja.
 */
export interface CamposDaProcura {
  nomeProduto?: string;
  produtoId?: string;
  quantidade?: number;
  unidade?: string;
  causaId?: string;
  /** Só com cliente identificado: o servidor recusa sem ele. */
  avisarQuandoDisponivel?: boolean;
  clienteId?: string;
  observacao?: string;
}

export interface RegistarPedidoClienteDto extends CamposDaProcura {
  sessaoId: string;
}

/** O pedido gravado, tal como o registo o devolve. */
export interface PedidoProcuraRegistado {
  id: string;
  nomeProduto: string;
  produtoId: string | null;
  quantidade: number;
  unidade: string;
  canal: CanalComercial;
  estado: EstadoProcura;
  stockObservado: number | null;
  avisarQuandoDisponivel: boolean;
  clienteId: string | null;
  loja: { id: string; nome: string };
  causa: { id: string; codigo: string; nome: string | null; sistema: boolean } | null;
  /** A causa veio do stock (o registo não escolheu nenhuma). */
  causaSugerida: boolean;
  createdAt: string;
}

export interface RankingPedidoCliente {
  nomeProduto: string;
  totalPedidos: number;
  ultimoPedidoEm: string;
}

export const registarPedidoCliente = async (payload: RegistarPedidoClienteDto) => {
  const { data } = await api.post<PedidoProcuraRegistado>('/pedidos-cliente', payload);
  return data;
};

export const getRankingPedidosCliente = async (lojaId?: string) => {
  const { data } = await api.get<RankingPedidoCliente[]>('/pedidos-cliente/ranking', {
    params: lojaId ? { lojaId } : undefined,
  });
  return data;
};
