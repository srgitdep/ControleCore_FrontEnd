/**
 * Preço de atacado por quantidade — cópia da regra do backend (`src/shared/preco-atacado.ts`),
 * com os mesmos testes. O servidor é a autoridade; esta cópia existe para o carrinho do PDV e
 * o do Compra Fácil mostrarem o total que vai ser cobrado.
 */
export interface AtacadoDoProduto {
  precoAtacado?: number | null;
  quantidadeMinimaAtacado?: number | null;
}

/** O atacado aplica-se a esta quantidade? Inclusive: «a partir de 12» inclui as 12. */
export function aplicaAtacado(atacado: AtacadoDoProduto, quantidade: number): boolean {
  return (
    atacado.precoAtacado != null &&
    atacado.quantidadeMinimaAtacado != null &&
    quantidade >= atacado.quantidadeMinimaAtacado
  );
}

/** O preço unitário da linha: com o atacado aplicável, o mais baixo dos dois. */
export function precoDaLinha(precoBase: number, atacado: AtacadoDoProduto, quantidade: number): number {
  return aplicaAtacado(atacado, quantidade) ? Math.min(precoBase, atacado.precoAtacado!) : precoBase;
}
