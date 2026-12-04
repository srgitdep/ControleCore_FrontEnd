import type { SugestaoCompra } from '../api/purchases.api';

/** Uma linha de pedido de compra em construção. */
export interface LinhaDePedido {
  produtoId: string;
  nome: string;
  quantidade: number;
  custoUnitario: number;
}

/**
 * Converte uma sugestão de reposição numa linha de pedido.
 *
 * O custo vem do fornecedor sugerido quando existe; sem ele, deduz-se do valor estimado que o
 * backend já calculou, em vez de pôr 0 e obrigar a escrevê-lo. A quantidade nunca é zero —
 * o pedido seria recusado ao gravar, longe de quem acrescentou a linha.
 */
export function linhaDaSugestao(s: SugestaoCompra): LinhaDePedido {
  const quantidade = s.quantidadeSugerida > 0 ? s.quantidadeSugerida : 1;
  const custoUnitario =
    s.fornecedorSugerido?.custoCompra ??
    (s.quantidadeSugerida > 0 ? s.valorEstimado / s.quantidadeSugerida : 0);

  return { produtoId: s.produtoId, nome: s.nome, quantidade, custoUnitario };
}
