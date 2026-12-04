import type { FonteDeNotificacoes } from '@/shared/notificacoes/tipos';
import { estafetaApi, pushDoEstafeta } from '../api/estafeta.api';
import { useEstafetaStore } from '../store/useEstafetaStore';

export function useFonteDoEstafeta(): FonteDeNotificacoes {
  const autenticado = useEstafetaStore((s) => s.autenticado);

  const titular = useEstafetaStore((s) => s.utilizador?.codigo ?? '');

  return {
    chave: 'notificacoes-estafeta',
    api: {
      listar: (pagina) => estafetaApi.notificacoes(pagina),
      contagem: () => estafetaApi.contagemDeNotificacoes(),
      marcarLida: (id) => estafetaApi.marcarNotificacaoLida(id),
      marcarTodasLidas: () => estafetaApi.marcarNotificacoesLidas(),
    },
    activo: autenticado,
    titular,
    push: pushDoEstafeta,
    obterToken: () => estafetaApi.tokenDeSocket(),
  };
}
