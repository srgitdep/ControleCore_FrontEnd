import { api } from '@/shared/config';

// ──â”€ Types ────────────────────────────────────────────────────────────────────

export interface VendaItemDto {
  produtoId: string;
  quantidade: number;
  desconto?: number;
}

export type MetodoPagamento = 'NUMERARIO' | 'CARTAO' | 'MPESA' | 'EMOLA';

export interface PagamentoVendaDto {
  metodo: MetodoPagamento;
  valorEntregue: number;
}

export interface ProcessarVendaDto {
  itens: VendaItemDto[];
  // O backend aceita array de pagamentos (split payment)
  pagamentos: PagamentoVendaDto[];
  // Desconto aplicado ao total da venda, para além dos descontos por linha
  descontoGlobal?: number;
  clienteId?: string;
  emailCliente?: string;
}

// ──â”€ API Functions ────────────────────────────────────────────────────────────

export interface ItemDaVenda {
  /** Na venda acabada de fazer. No histórico vem em `produto.nome`. */
  nomeProduto?: string;
  produto?: { nome: string } | null;
  quantidade: number;
  precoUnitario: number;
  desconto: number;
  /** Com IVA, quando a empresa o cobra. */
  subtotal: number;
  taxaIva: number;
}

export interface PagamentoDaVenda {
  metodo: string;
  valorPago: number;
  troco: number;
}

/** Quem vende, como sai no talão. */
export interface EmitenteDoTalao {
  nome: string;
  nuit: string;
  morada: string | null;
  telefone: string | null;
  /** A loja onde se vendeu; nula quando não acrescenta nada ao nome e à morada da empresa. */
  loja: { nome: string; morada: string | null } | null;
}

/** O cliente identificado na venda. */
export interface ClienteDoTalao {
  nome: string;
  nuit: string | null;
}

/** O que o servidor devolve de uma venda registada, com o que o talão mostra. */
export interface VendaProcessada {
  vendaCriada: { id: string; numeroFatura: string; createdAt: string; taxaEntrega?: number };
  itensPreparados: ItemDaVenda[];
  pagamentosPreparados: PagamentoDaVenda[];
  subtotalGlobal: number;
  descontoGlobal: number;
  ivaGlobal: number;
  totalGlobal: number;
  trocoGlobal: number;
  caixeiro: { name: string } | null;
  emitente?: EmitenteDoTalao;
  cliente?: ClienteDoTalao | null;
  /** A venda já estava registada, de uma cobrança anterior com a mesma chave. */
  repetida?: boolean;
}

/** Uma venda no histórico de uma sessão de caixa. */
export interface VendaDaSessao {
  id: string;
  numeroFatura: string;
  estado: string;
  createdAt: string;
  subtotal: number;
  totalIva: number;
  totalDesconto: number;
  taxaEntrega?: number;
  totalFinal: number;
  itens: ItemDaVenda[];
  pagamentos: PagamentoDaVenda[];
  emitente?: EmitenteDoTalao;
  cliente?: ClienteDoTalao | null;
}

/**
 * Regista a venda. `chave` identifica a cobrança: repetir o pedido com a mesma devolve a venda já
 * registada, em vez de criar outra.
 */
export const processarVenda = async (
  payload: ProcessarVendaDto,
  chave: string,
): Promise<VendaProcessada> => {
  const { data } = await api.post('/vendas/processar', payload, {
    headers: { 'Idempotency-Key': chave },
  });
  return data;
};

/**
 * Anula uma venda concluída: devolve o stock e retira da gaveta o numerário que a
 * venda lá pôs. A venda passa a CANCELADA e não é apagada, para a numeração de
 * facturas não ter buracos.
 *
 * Exige caixa aberto — uma sessão fechada já teve a quebra apurada.
 */
export const anularVenda = async (vendaId: string, motivo: string) => {
  const { data } = await api.post(`/vendas/${vendaId}/anular`, { motivo });
  return data;
};

export const enviarRecibo = async (vendaId: string, email: string) => {
  const { data } = await api.post(`/vendas/${vendaId}/send-receipt`, { email });
  return data;
};
