import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { mensagemDeErro } from '@/shared/utils';
import { despesasLojaApi } from '../api/despesasLoja.api';
import type {
  CriarDespesaAvulsaDto,
  CriarDespesaRecorrenteDto,
} from '../api/despesasLoja.api';
import { CHAVE_RENTABILIDADE } from './useRentabilidadeLojas';

const CHAVE = 'despesas-loja';

/** Tudo o que o pagamento ou a criação de uma despesa mexe: o mês da loja e o resto do Financeiro. */
function useInvalidarDespesas() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: [CHAVE] });
    queryClient.invalidateQueries({ queryKey: [CHAVE_RENTABILIDADE] });
    queryClient.invalidateQueries({ queryKey: ['contas-pagar'] });
    queryClient.invalidateQueries({ queryKey: ['dre-summary'] });
    queryClient.invalidateQueries({ queryKey: ['cash-flow'] });
  };
}

export function useDespesasDaLoja(lojaId: string | undefined, mes: string) {
  return useQuery({
    queryKey: [CHAVE, 'mes', lojaId, mes],
    queryFn: () => despesasLojaApi.listar(lojaId!, mes),
    enabled: !!lojaId,
  });
}

export function useDespesasRecorrentes(lojaId: string | undefined) {
  return useQuery({
    queryKey: [CHAVE, 'recorrentes', lojaId],
    queryFn: () => despesasLojaApi.listarRecorrentes(lojaId!),
    enabled: !!lojaId,
  });
}

export function useCriarDespesaAvulsa() {
  const { t } = useTranslation('financeiro');
  const invalidar = useInvalidarDespesas();
  return useMutation({
    mutationFn: (dto: CriarDespesaAvulsaDto) => despesasLojaApi.criarAvulsa(dto),
    onSuccess: () => {
      toast.success(t('despesas_loja.toast_criada'));
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('despesas_loja.erro_guardar'))),
  });
}

export function useActualizarDespesaLoja() {
  const { t } = useTranslation('financeiro');
  const invalidar = useInvalidarDespesas();
  return useMutation({
    mutationFn: ({ id, ...dto }: { id: string } & Parameters<typeof despesasLojaApi.actualizar>[1]) =>
      despesasLojaApi.actualizar(id, dto),
    onSuccess: () => {
      toast.success(t('despesas_loja.toast_actualizada'));
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('despesas_loja.erro_guardar'))),
  });
}

export function useGuardarDespesaRecorrente() {
  const { t } = useTranslation('financeiro');
  const invalidar = useInvalidarDespesas();
  return useMutation({
    mutationFn: (
      args:
        | { tipo: 'criar'; dto: CriarDespesaRecorrenteDto }
        | { tipo: 'actualizar'; id: string; dto: Parameters<typeof despesasLojaApi.actualizarRecorrente>[1] },
    ) =>
      args.tipo === 'criar'
        ? despesasLojaApi.criarRecorrente(args.dto)
        : despesasLojaApi.actualizarRecorrente(args.id, args.dto),
    onSuccess: () => {
      toast.success(t('despesas_loja.toast_recorrente'));
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('despesas_loja.erro_guardar'))),
  });
}

export function useGerarDespesasDoMes() {
  const { t } = useTranslation('financeiro');
  const invalidar = useInvalidarDespesas();
  return useMutation({
    mutationFn: ({ lojaId, mes }: { lojaId: string; mes: string }) =>
      despesasLojaApi.gerar(lojaId, mes),
    onSuccess: (r) => {
      toast.success(t('despesas_loja.toast_geradas', { count: r.criadas }));
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('despesas_loja.erro_gerar'))),
  });
}
