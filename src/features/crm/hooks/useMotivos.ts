import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { mensagemDeErro } from '@/shared/utils';
import {
  actualizarMotivo,
  criarMotivo,
  listarMotivos,
  type FiltroMotivos,
} from '../api/motivos.api';

const CHAVE = 'crm-motivos';

/** Os motivos da empresa. `enabled` para não pedir a quem não tem acesso às oportunidades. */
export function useMotivosCrm(filtro: FiltroMotivos = {}, enabled = true) {
  return useQuery({
    queryKey: [CHAVE, filtro],
    queryFn: () => listarMotivos(filtro),
    enabled,
  });
}

export function useCriarMotivo() {
  const { t } = useTranslation('crm');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: criarMotivo,
    onSuccess: () => {
      toast.success(t('motivos.criado'));
      queryClient.invalidateQueries({ queryKey: [CHAVE] });
    },
    onError: (error: unknown) => {
      toast.error(mensagemDeErro(error, t('motivos.erro_criar')));
    },
  });
}

export function useActualizarMotivo() {
  const { t } = useTranslation('crm');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: actualizarMotivo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHAVE] });
    },
    onError: (error: unknown) => {
      toast.error(mensagemDeErro(error, t('motivos.erro_actualizar')));
    },
  });
}
