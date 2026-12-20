import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { mensagemDeErro } from '@/shared/utils';
import {
  actualizarFuncionario,
  criarFuncionario,
  darAcessoAoSistema,
  getEmployees,
} from '../api/hr.api';
import type {
  ActualizarFuncionarioPayload,
  CriarFuncionarioPayload,
  DarAcessoPayload,
} from '../types';

const CHAVE = ['hr-funcionarios'] as const;

/** Todos os funcionários da empresa — com e sem acesso ao sistema. */
export function useFuncionarios() {
  return useQuery({ queryKey: CHAVE, queryFn: getEmployees });
}

/** Criar um funcionário ou dar-lhe acesso mexe também na lista de utilizadores. */
export function useInvalidarFuncionarios() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: CHAVE });
    void queryClient.invalidateQueries({ queryKey: ['users'] });
  };
}

export function useCriarFuncionario() {
  const { t } = useTranslation('rh');
  const invalidar = useInvalidarFuncionarios();
  return useMutation({
    mutationFn: (payload: CriarFuncionarioPayload) => criarFuncionario(payload),
    onSuccess: (r) => {
      toast.success(
        r.acessoSistema
          ? t('funcionario.toast_criado_com_acesso', { codigo: r.code })
          : t('funcionario.toast_criado'),
      );
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('funcionario.erro_criar'))),
  });
}

export function useDarAcessoAoSistema() {
  const { t } = useTranslation('rh');
  const invalidar = useInvalidarFuncionarios();
  return useMutation({
    mutationFn: ({ id, ...payload }: DarAcessoPayload & { id: string }) =>
      darAcessoAoSistema(id, payload),
    onSuccess: (r) => {
      if (r.emailEnviado) toast.success(t('funcionario.toast_acesso', { email: r.email }));
      else toast(t('funcionario.toast_acesso_sem_email'), { icon: '⚠️' });
      invalidar();
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('funcionario.erro_acesso'))),
  });
}

export function useActualizarFuncionario() {
  const { t } = useTranslation('rh');
  const queryClient = useQueryClient();
  const invalidar = useInvalidarFuncionarios();
  return useMutation({
    mutationFn: ({ id, ...payload }: ActualizarFuncionarioPayload & { id: string }) =>
      actualizarFuncionario(id, payload),
    onSuccess: () => {
      toast.success(t('funcionario.toast_cargo'));
      invalidar();
      // A loja do funcionário decide onde contam os salários na rentabilidade das lojas.
      void queryClient.invalidateQueries({ queryKey: ['rentabilidade-lojas'] });
    },
    onError: (e) => toast.error(mensagemDeErro(e, t('funcionario.erro_cargo'))),
  });
}
