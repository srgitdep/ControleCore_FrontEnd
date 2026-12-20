import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { rentabilidadeLojasApi } from '../api/rentabilidadeLojas.api';

/**
 * A chave das consultas de rentabilidade. Uma despesa lançada, paga ou corrigida muda o
 * resultado da loja: `useInvalidarDespesas` invalida-a, e a do RH também (mudar um
 * funcionário de loja leva-lhe os salários).
 */
export const CHAVE_RENTABILIDADE = 'rentabilidade-lojas';

/** `de` e `ate` em `AAAA-MM`. */
export function useRentabilidadeLojas(de: string, ate: string) {
  return useQuery({
    queryKey: [CHAVE_RENTABILIDADE, de, ate],
    queryFn: () => rentabilidadeLojasApi.obter(de, ate),
    // Ao mudar de mês, a tabela fica com os números do mês anterior até chegarem os novos,
    // em vez de piscar para um indicador de carregamento.
    placeholderData: keepPreviousData,
  });
}
