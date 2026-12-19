import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { registarPedidoCliente, getRankingPedidosCliente } from '../api/pedidosCliente.api';
import type { RegistarPedidoClienteDto } from '../api/pedidosCliente.api';
import toast from 'react-hot-toast';
import i18n from '@/i18n';
import { mensagemDeErro } from '@/shared/utils';

/**
 * `avisarErros: false` para quem mostra o erro junto ao campo (o formulário da procura);
 * por omissão, um toast.
 */
export function useRegistarPedidoCliente({ avisarErros = true }: { avisarErros?: boolean } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegistarPedidoClienteDto) => registarPedidoCliente(data),
    onSuccess: () => {
      toast.success(i18n.t('pos:pedidoCliente.registado'));
      queryClient.invalidateQueries({ queryKey: ['pedidos-cliente-ranking'] });
      queryClient.invalidateQueries({ queryKey: ['crm-procura'] });
    },
    onError: (error: any) => {
      if (avisarErros) {
        toast.error(mensagemDeErro(error, i18n.t('pos:pedidoCliente.erro_registar')));
      }
    },
  });
}

export function useRankingPedidosCliente(lojaId?: string) {
  return useQuery({
    queryKey: ['pedidos-cliente-ranking', lojaId],
    queryFn: () => getRankingPedidosCliente(lojaId),
  });
}
