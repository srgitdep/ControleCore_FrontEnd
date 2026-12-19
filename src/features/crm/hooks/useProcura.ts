import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { mensagemDeErro } from '@/shared/utils';
import {
  alterarEstadoProcura,
  associarClienteProcura,
  listarLojasProcura,
  listarProcura,
  obterResumoProcura,
  registarProcuraCrm,
  type AlterarEstadoProcuraDto,
  type AssociarClienteProcuraDto,
  type FiltroProcura,
  type FiltroResumoProcura,
  type RegistarProcuraCrmDto,
} from '../api/procura.api';

/**
 * Prefixo partilhado com `usePedidosCliente`: um registo feito no POS invalida `['crm-procura']`
 * e refresca tanto a lista como o resumo.
 */
const CHAVE = 'crm-procura';

export function useListaProcura(filtro: FiltroProcura = {}, enabled = true) {
  return useQuery({
    queryKey: [CHAVE, 'lista', filtro],
    queryFn: () => listarProcura(filtro),
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useResumoProcura(filtro: FiltroResumoProcura = {}, enabled = true) {
  return useQuery({
    queryKey: [CHAVE, 'resumo', filtro],
    queryFn: () => obterResumoProcura(filtro),
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useLojasProcura(enabled = true) {
  return useQuery({
    queryKey: [CHAVE, 'lojas'],
    queryFn: listarLojasProcura,
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}

export function useRegistarProcuraCrm({ avisarErros = true }: { avisarErros?: boolean } = {}) {
  const { t } = useTranslation('crm');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegistarProcuraCrmDto) => registarProcuraCrm(payload),
    onSuccess: (pedido) => {
      toast.success(t('procura.registado'));
      queryClient.invalidateQueries({ queryKey: [CHAVE] });
      queryClient.invalidateQueries({ queryKey: ['pedidos-cliente-ranking'] });
      if (pedido.clienteId) {
        queryClient.invalidateQueries({ queryKey: ['cliente-360', pedido.clienteId] });
      }
    },
    onError: (error: unknown) => {
      if (avisarErros) {
        toast.error(mensagemDeErro(error, t('procura.form.erro_registar')));
      }
    },
  });
}

export function useAlterarEstadoProcura({ avisarErros = true }: { avisarErros?: boolean } = {}) {
  const { t } = useTranslation('crm');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AlterarEstadoProcuraDto }) =>
      alterarEstadoProcura(id, dto),
    onSuccess: () => {
      toast.success(t('procura.estado_actualizado'));
      queryClient.invalidateQueries({ queryKey: [CHAVE] });
      // Marcar ou reabrir um duplicado altera o ranking do Stock.
      queryClient.invalidateQueries({ queryKey: ['pedidos-cliente-ranking'] });
    },
    onError: (error: unknown) => {
      if (avisarErros) {
        toast.error(mensagemDeErro(error, t('procura.erro_estado')));
      }
    },
  });
}

export function useAssociarClienteProcura({ avisarErros = true }: { avisarErros?: boolean } = {}) {
  const { t } = useTranslation('crm');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AssociarClienteProcuraDto }) =>
      associarClienteProcura(id, dto),
    onSuccess: () => {
      toast.success(t('procura.cliente_associado'));
      queryClient.invalidateQueries({ queryKey: [CHAVE] });
      // O evento `PROCURA_REGISTADA` sai do cliente anterior e entra no novo.
      queryClient.invalidateQueries({ queryKey: ['cliente-360'] });
    },
    onError: (error: unknown) => {
      if (avisarErros) {
        toast.error(mensagemDeErro(error, t('procura.erro_cliente')));
      }
    },
  });
}
