import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { mensagemDeErro } from '@/shared/utils';
import { permissoesApi } from '../api/permissoes.api';
import { CHAVE_PERFIS } from './usePerfis';

const chaveLojasDoPerfil = (perfilId: string) => ['perfis', perfilId, 'lojas'] as const;

/** As lojas que o perfil vê no CRM comercial (vazio = todas). */
export function useLojasDoPerfil(perfilId: string | null | undefined) {
  return useQuery({
    queryKey: chaveLojasDoPerfil(perfilId ?? ''),
    queryFn: () => permissoesApi.lojasDoPerfil(perfilId!),
    enabled: !!perfilId,
  });
}

/**
 * Grava as lojas do perfil. Num perfil de sistema o servidor cria a cópia da empresa e
 * devolve o id dela: a lista de perfis é recarregada para o ecrã passar a mostrá-la.
 */
export function useDefinirLojasDoPerfil() {
  const queryClient = useQueryClient();
  const { t } = useTranslation('shell');

  return useMutation({
    mutationFn: ({ perfilId, lojaIds }: { perfilId: string; lojaIds: string[] }) =>
      permissoesApi.definirLojasDoPerfil(perfilId, lojaIds),
    onSuccess: async (gravado, { perfilId }) => {
      toast.success(t('permissoes.lojas.sucesso'));
      queryClient.setQueryData(chaveLojasDoPerfil(gravado.perfilId), gravado);
      if (gravado.perfilId !== perfilId) {
        await queryClient.invalidateQueries({ queryKey: CHAVE_PERFIS, exact: true });
      }
    },
    onError: (erro) => toast.error(mensagemDeErro(erro, t('permissoes.lojas.erro_guardar'))),
  });
}
