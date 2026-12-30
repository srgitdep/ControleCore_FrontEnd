import { useMutation, useQueryClient } from '@tanstack/react-query';
import { processarVenda, enviarRecibo } from '../api/vendas.api';
import type { ProcessarVendaDto } from '../api/vendas.api';
import toast from 'react-hot-toast';
import i18n from '@/i18n';
import { mensagemDeErro } from '@/shared/utils';
import { usePosStore } from '../store/posStore';
import { jaRegistadaDiferente, respostaIncerta } from '../utils/cobranca';

export const CHAVE_PROCESSAR_VENDA = ['processar-venda'];

export function useProcessarVenda() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CHAVE_PROCESSAR_VENDA,
    // Sem rede, falha logo. Por omissão ficava à espera e a venda saía sozinha quando a rede
    // voltasse, talvez já sem o cliente à frente.
    networkMode: 'always',
    mutationFn: ({ venda, chave }: { venda: ProcessarVendaDto; chave: string }) =>
      processarVenda(venda, chave),
    onSuccess: ({ repetida }, { chave }) => {
      // Já, e não ao fechar o recibo: recarregar com o recibo aberto, ou mudar de página antes
      // da resposta, trazia de volta uma venda já cobrada. Se entretanto se começou outra
      // venda, é essa que está no carrinho, e fica.
      const pos = usePosStore.getState();
      if (pos.chaveDaVenda === chave) pos.clearCart();
      toast.success(i18n.t(repetida ? 'pos:venda.ja_registada' : 'pos:venda.processada'));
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
    onError: (error, { chave }) => {
      const incerta = respostaIncerta(error);
      const pos = usePosStore.getState();
      if (pos.chaveDaVenda === chave) pos.setCobrancaPorConfirmar(incerta);
      // O PDV pergunta o que fazer (`POSPage`), e é lá que se explica a cobrança por confirmar.
      if (jaRegistadaDiferente(error)) return;
      toast.error(
        incerta
          ? i18n.t('pos:venda.sem_resposta')
          : mensagemDeErro(error, i18n.t('pos:venda.erro_processar')),
      );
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
