import { useMutation, useQueryClient } from '@tanstack/react-query';
import { processarVenda, enviarRecibo } from '../api/vendas.api';
import type { ProcessarVendaDto } from '../api/vendas.api';
import toast from 'react-hot-toast';
import i18n from '@/i18n';
import { mensagemDeErro } from '@/shared/utils';
import { usePosStore } from '../store/posStore';

export const CHAVE_PROCESSAR_VENDA = ['processar-venda'];

export function useProcessarVenda() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CHAVE_PROCESSAR_VENDA,
    mutationFn: (data: ProcessarVendaDto) => {
      // Aqui, e não em `onMutate`: sem rede, o pedido fica à espera e ainda não saiu.
      usePosStore.getState().setACobrar(true);
      return processarVenda(data);
    },
    onSuccess: () => {
      // Já, e não ao fechar o recibo: recarregar com o recibo aberto, ou mudar de página antes
      // da resposta, trazia de volta uma venda já cobrada.
      usePosStore.getState().clearCart();
      toast.success(i18n.t('pos:venda.processada'));
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
      queryClient.invalidateQueries({ queryKey: ['produtos'] });
      queryClient.invalidateQueries({ queryKey: ['finance'] });
      // A venda abate stock e cria movimentos: sem isto, quem tenha o módulo de
      // Stock aberto continuaria a ver saldos anteriores à venda.
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['stock'] });
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] });
      queryClient.invalidateQueries({ queryKey: ['all-stock-movements'] });
    },
    onError: (error: any) => {
      usePosStore.getState().setACobrar(false);
      toast.error(mensagemDeErro(error, i18n.t('pos:venda.erro_processar')));
    }
  });
}

export function useEnviarRecibo() {
  return useMutation({
    mutationFn: ({ vendaId, email }: { vendaId: string; email: string }) => enviarRecibo(vendaId, email),
    onSuccess: () => {
      toast.success(i18n.t('pos:recibo.enviado'));
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:recibo.erro_enviar')));
    }
  });
}
