import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { mensagemDeErro } from '@/shared/utils';
import {
  relatorioDiarioApi,
  type PreferenciaRelatorioDiarioInput,
} from '../api/relatorioDiario.api';
import { updateLoja } from '../api/lojas.api';

const chave = (lojaId: string) => ['relatorio-diario-envios', lojaId];

export function useEnviosRelatorioDiario(lojaId: string) {
  return useQuery({
    queryKey: chave(lojaId),
    queryFn: () => relatorioDiarioApi.listarEnvios(lojaId),
  });
}

export function useEnviarRelatorioDiario(lojaId: string) {
  const { t } = useTranslation('lojas');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => relatorioDiarioApi.enviar(lojaId),
    onSuccess: (envio) => {
      toast.success(t('relatorio.toast_enviado', { email: envio.destinatario ?? '' }));
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('relatorio.erro_enviar'))),
    // Também depois de uma falha: o envio falhado fica registado e aparece na lista.
    onSettled: () => queryClient.invalidateQueries({ queryKey: chave(lojaId) }),
  });
}

const CHAVE_PREFERENCIA = ['relatorio-diario-preferencia'];

/** Como eu recebo o relatório diário (Configurações da Empresa). */
export function usePreferenciaRelatorioDiario() {
  return useQuery({
    queryKey: CHAVE_PREFERENCIA,
    queryFn: relatorioDiarioApi.obterPreferencia,
  });
}

export function useGravarPreferenciaRelatorioDiario() {
  const { t } = useTranslation('configuracoesEmpresa');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: PreferenciaRelatorioDiarioInput) =>
      relatorioDiarioApi.gravarPreferencia(dados),
    onSuccess: (preferencia) => {
      queryClient.setQueryData(CHAVE_PREFERENCIA, preferencia);
      toast.success(t('relatorio_diario.toast_gravado'));
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('relatorio_diario.erro_gravar'))),
  });
}

export function useAlternarRelatorioDiario(lojaId: string, onUpdate: () => void) {
  const { t } = useTranslation('lojas');
  return useMutation({
    mutationFn: (activo: boolean) => updateLoja(lojaId, { relatorioDiarioActivo: activo }),
    onSuccess: (_, activo) => {
      toast.success(activo ? t('relatorio.toast_ligado') : t('relatorio.toast_desligado'));
      onUpdate();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('relatorio.erro_guardar'))),
  });
}
