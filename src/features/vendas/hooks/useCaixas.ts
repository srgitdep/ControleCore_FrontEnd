import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { 
  obterCaixasDisponiveis, 
  obterMinhaSessao, 
  obterHistoricoSessoes, 
  obterVendasDaSessao,
  fecharSessaoPeloGestor,
  abrirSessao, 
  fecharSessao, 
  registrarSangria, 
  registrarReforco,
  getAllCaixas,
  criarCaixa,
  atualizarCaixa,
  removerCaixa
} from '../api/caixas.api';
import toast from 'react-hot-toast';
import i18n from '@/i18n';
import { mensagemDeErro } from '@/shared/utils';

export function useCaixasDisponiveis() {
  return useQuery({
    queryKey: ['caixas-disponiveis'],
    queryFn: obterCaixasDisponiveis,
  });
}

export function useMinhaSessao() {
  return useQuery({
    queryKey: ['minha-sessao'],
    queryFn: obterMinhaSessao,
    // «Sem sessão» chega como `null`, não como erro; um erro é rede ou servidor, e vale a pena
    // tentar de novo antes de o mostrar.
    retry: 2,
  });
}

export function useHistoricoSessoes(pagina = 1) {
  return useQuery({
    queryKey: ['historico-sessoes', pagina],
    queryFn: () => obterHistoricoSessoes(pagina),
    // Ao mudar de página, a anterior fica à vista até a nova chegar.
    placeholderData: keepPreviousData,
  });
}

/** As vendas de uma sessão do histórico, pedidas só quando a sessão é aberta. */
export function useVendasDaSessao(sessaoId: string | null) {
  return useQuery({
    queryKey: ['vendas-da-sessao', sessaoId],
    queryFn: () => obterVendasDaSessao(sessaoId as string),
    enabled: !!sessaoId,
  });
}

export function useAbrirSessao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caixaId, saldoInicial }: { caixaId: string; saldoInicial: number }) => abrirSessao(caixaId, saldoInicial),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.aberta'));
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
      queryClient.invalidateQueries({ queryKey: ['caixas-disponiveis'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_abrir')));
      // A recusa quer dizer que a lista estava desactualizada: o caixa foi aberto por outra pessoa,
      // ou o próprio operador já tem uma sessão (aberta noutra aba). Recarregar mostra o estado real.
      queryClient.invalidateQueries({ queryKey: ['caixas-disponiveis'] });
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
    }
  });
}

export function useFecharSessao() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessaoId, payload }: { sessaoId: string; payload: { saldoDeclarado: number; observacoes?: string } }) => fecharSessao(sessaoId, payload),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.fechada'));
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
      queryClient.invalidateQueries({ queryKey: ['historico-sessoes'] });
      queryClient.invalidateQueries({ queryKey: ['caixas-disponiveis'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_fechar')));
    }
  });
}

export function useRegistrarSangria() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessaoId, payload }: { sessaoId: string; payload: { valor: number; motivo: string } }) => registrarSangria(sessaoId, payload),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.sangria_registada'));
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_sangria')));
    }
  });
}

export function useRegistrarReforco() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessaoId, payload }: { sessaoId: string; payload: { valor: number; motivo: string } }) => registrarReforco(sessaoId, payload),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.reforco_registado'));
      queryClient.invalidateQueries({ queryKey: ['minha-sessao'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_reforco')));
    }
  });
}

/** Um gestor fecha, pela gestão de caixas, a sessão de outro operador. */
export function useFecharSessaoPeloGestor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessaoId, payload }: { sessaoId: string; payload: { saldoDeclarado: number; observacoes: string } }) =>
      fecharSessaoPeloGestor(sessaoId, payload),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.fechada'));
      queryClient.invalidateQueries({ queryKey: ['historico-sessoes'] });
      queryClient.invalidateQueries({ queryKey: ['caixas-disponiveis'] });
      queryClient.invalidateQueries({ queryKey: ['caixas-fisicos'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_fechar')));
    },
  });
}

// Físicos
export function useCaixasFisicos() {
  return useQuery({
    queryKey: ['caixas-fisicos'],
    queryFn: getAllCaixas,
  });
}

export function useCriarCaixaFisico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { lojaId: string; nome: string }) => criarCaixa(data),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.criado'));
      queryClient.invalidateQueries({ queryKey: ['caixas-fisicos'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_criar')));
    }
  });
}

export function useAtualizarCaixaFisico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { nome?: string; isActive?: boolean } }) => atualizarCaixa(id, data),
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.atualizado'));
      queryClient.invalidateQueries({ queryKey: ['caixas-fisicos'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_atualizar')));
    }
  });
}

export function useRemoverCaixaFisico() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removerCaixa,
    onSuccess: () => {
      toast.success(i18n.t('pos:caixa.removido'));
      queryClient.invalidateQueries({ queryKey: ['caixas-fisicos'] });
    },
    onError: (error: any) => {
      toast.error(mensagemDeErro(error, i18n.t('pos:caixa.erro_remover')));
    }
  });
}
