/** O que o PDV sabe sobre o caixa do operador. */
export type EstadoDaSessao = 'a_verificar' | 'aberta' | 'sem_sessao' | 'desconhecida';

/**
 * O estado do caixa a partir da consulta `useMinhaSessao`.
 *
 * A sessão conhecida vale mais do que o erro: o React Query marca a consulta como falhada
 * quando uma verificação em segundo plano não chega ao servidor, mas guarda os dados. Olhar
 * primeiro para o erro mostrava o caixa como fechado a cada quebra de rede. Se a sessão tiver
 * mesmo sido fechada (por um gestor), a verificação seguinte devolve `null`, e o servidor
 * recusa a venda até lá.
 */
export function estadoDaSessao({
  sessao,
  aCarregar,
  erro,
}: {
  sessao: unknown;
  aCarregar: boolean;
  erro: boolean;
}): EstadoDaSessao {
  if (sessao) return 'aberta';
  if (aCarregar) return 'a_verificar';
  return erro ? 'desconhecida' : 'sem_sessao';
}
