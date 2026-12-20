// ──â”€ Enums ────────────────────────────────────────────────────────────────────

export type TipoLancamento = 'RECEITA' | 'DESPESA';

export type EstadoLancamento = 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';

// ──â”€ DRE ──────────────────────────────────────────────────────────────────────

export interface TopProduto {
  produtoId: string;
  nome: string;
  receita: number;
  quantidade: number;
}

export interface DreSummary {
  periodo: { mes: number; ano: number };
  // Linha DRE
  /** O total cobrado: com IVA e com as taxas de entrega. */
  faturamentoBruto: number;
  ivaCobrado: number;
  taxasEntrega: number;
  /** Facturação − IVA − taxas de entrega: a mercadoria vendida. */
  vendasLiquidas: number;
  cmv: number;
  margemBruta: number;
  /** Sobre as vendas líquidas. */
  margemBrutaPercentagem: number;
  // Despesas
  /** Sem as compras a fornecedores: essas já estão no CMV. */
  despesasPagas: number;
  despesasPendentes: number;
  /** As contas de fornecedor pagas no mês — só para informação, não entram no lucro. */
  comprasFornecedoresPagas: number;
  // RecebÍveis
  receitasReceber: number;
  // Resultado
  lucroOperacionalEstimado: number;
  // Operacional
  totalVendasRealizadas: number;
  ticketMedioVenda: number;
  topProdutos: TopProduto[];
}

// ──â”€ Fluxo de Caixa ──────────────────────────────────────────────────────────â”€

export interface CashFlowPoint {
  data: string; // ISO date: "2026-07-15"
  receber: number;
  pagar: number;
  saldoProjetado: number;
}

export interface CashFlowProjection {
  saldoAtual: number;
  serie: CashFlowPoint[];
  /** Contas a pagar já vencidas e por pagar; já descontadas no saldo projectado desde hoje. */
  pagarEmAtraso?: number;
  /** Valores a receber já vencidos; ficam fora do saldo projectado. */
  receberEmAtraso?: number;
  saldoMinimo?: { valor: number; data: string };
  primeiroDiaNegativo?: string | null;
}

// ──â”€ Registros Financeiros ────────────────────────────────────────────────────

export interface FornecedorInfo {
  id: string;
  nome: string;
  telefone?: string | null;
}

export interface ClienteInfo {
  id: string;
  nome: string;
  creditoBloqueado: boolean;
  creditLimit: string; // Decimal comes as string from Prisma
}

export interface VendaInfo {
  id: string;
  numeroFatura: string;
}

export interface RegistroFinanceiro {
  id: string;
  empresaId: string;
  tipo: TipoLancamento;
  estado: EstadoLancamento;
  descricao: string;
  valor: string; // Decimal serialized as string
  dataVencimento: string; // ISO datetime
  dataPagamento: string | null;
  fornecedorId: string | null;
  fornecedor: FornecedorInfo | null;
  vendaId: string | null;
  venda: VendaInfo | null;
  clienteId: string | null;
  cliente: ClienteInfo | null;
  createdBySystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedRegistros {
  data: RegistroFinanceiro[];
  total: number;
  page: number;
  lastPage: number;
}
