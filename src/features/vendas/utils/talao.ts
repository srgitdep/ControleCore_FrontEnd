import type { ItemDaVenda, PagamentoDaVenda, VendaDaSessao, VendaProcessada } from '../api/vendas.api';

/** O que se passa ao talão: a resposta de uma venda acabada de fazer, ou uma venda do histórico. */
export type VendaDoTalao = VendaProcessada | (VendaDaSessao & { caixeiro?: { name: string } | null });

/** O talão pronto a mostrar, igual no ecrã, na impressão e no PDF. */
export interface Talao {
  vendaId: string;
  numero: string;
  /** O instante da venda, e não o de agora: um talão reaberto meses depois tem a data da compra. */
  data: string;
  operador: string | null;
  /** Nulo só com um servidor anterior a esta versão: não se mostra ninguém, em vez de um nome falso. */
  emitente: VendaDaSessao['emitente'] | null;
  cliente: VendaDaSessao['cliente'] | null;
  linhas: Array<{
    nome: string | null;
    quantidade: number;
    precoUnitario: number;
    subtotal: number;
    /** A taxa de IVA cobrada na linha; nula se não se cobrou. */
    taxaIva: number | null;
  }>;
  subtotal: number;
  descontos: number;
  iva: number;
  taxaEntrega: number;
  total: number;
  pagamentos: PagamentoDaVenda[];
  troco: number;
}

/**
 * A linha guarda sempre a taxa do produto, mesmo quando a empresa não cobra IVA. O que se cobrou
 * lê-se no subtotal, que traz o IVA. É a mesma conta do e-mail (`vendas/domain/talao.ts`).
 */
function taxaIvaCobrada(item: ItemDaVenda): number | null {
  const semIva = item.precoUnitario * item.quantidade - item.desconto;
  return item.subtotal - semIva > 1e-6 ? item.taxaIva : null;
}

const linhas = (itens: ItemDaVenda[]): Talao['linhas'] =>
  itens.map((item) => ({
    nome: item.nomeProduto ?? item.produto?.nome ?? null,
    quantidade: item.quantidade,
    precoUnitario: item.precoUnitario,
    subtotal: item.subtotal,
    taxaIva: taxaIvaCobrada(item),
  }));

export function lerTalao(venda: VendaDoTalao): Talao {
  const comum = {
    operador: venda.caixeiro?.name ?? null,
    emitente: venda.emitente ?? null,
    cliente: venda.cliente ?? null,
  };

  if ('vendaCriada' in venda) {
    return {
      ...comum,
      vendaId: venda.vendaCriada.id,
      numero: venda.vendaCriada.numeroFatura,
      data: venda.vendaCriada.createdAt,
      linhas: linhas(venda.itensPreparados),
      subtotal: venda.subtotalGlobal,
      descontos: venda.descontoGlobal,
      iva: venda.ivaGlobal,
      taxaEntrega: venda.vendaCriada.taxaEntrega ?? 0,
      total: venda.totalGlobal,
      pagamentos: venda.pagamentosPreparados,
      troco: venda.trocoGlobal,
    };
  }

  return {
    ...comum,
    vendaId: venda.id,
    numero: venda.numeroFatura,
    data: venda.createdAt,
    linhas: linhas(venda.itens),
    subtotal: venda.subtotal,
    descontos: venda.totalDesconto,
    iva: venda.totalIva,
    taxaEntrega: venda.taxaEntrega ?? 0,
    total: venda.totalFinal,
    pagamentos: venda.pagamentos,
    troco: venda.pagamentos.reduce((soma, p) => soma + p.troco, 0),
  };
}
