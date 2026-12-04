import type { LinhaTransferencia, PrevisaoAprovacao } from '../types/transferencia.types';

/** Aprovar por omissão daria menos do que o pedido: a origem não tem tanto acima do mínimo. */
export function temCorte(p: PrevisaoAprovacao | null): p is PrevisaoAprovacao {
  return !!p && p.cedivel < p.solicitada;
}

/** Com quanto a origem fica se se aprovar `quantidade`. */
export function origemFicaCom(p: PrevisaoAprovacao, quantidade: number): number {
  return Math.max(0, p.disponivel - quantidade);
}

/**
 * A quantidade que de facto segue, e se difere da pedida. Depois de aprovada é a reservada
 * (`quantidadeExpedida`), que pode ser menor do que a pedida — mostrar só a pedida fazia a
 * lista e a recepção dizerem números diferentes sem explicação.
 */
export function quantidadeQueSegue(linha: Pick<LinhaTransferencia, 'quantidadeSolicitada' | 'quantidadeExpedida'>) {
  const segue = linha.quantidadeExpedida ?? linha.quantidadeSolicitada;
  return { segue, reduzida: linha.quantidadeExpedida !== null && segue !== linha.quantidadeSolicitada };
}
