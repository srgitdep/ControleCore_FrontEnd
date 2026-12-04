import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { activarPush, consultarPush, desactivarPush, geracaoDoPush } from './push';
import type { EstadoDoPush } from './push';
import type { FonteDeNotificacoes } from './tipos';

/** O estado do push neste aparelho e as duas acções. Consulta-se uma vez por sessão. */
export function usePush(fonte: FonteDeNotificacoes) {
  const queryClient = useQueryClient();
  // Fora de `fonte.chave`: cada notificação nova invalida tudo o que está por baixo dela.
  const chave = ['push', fonte.chave, fonte.titular, geracaoDoPush()] as const;
  const gravar = (estado: EstadoDoPush) => queryClient.setQueryData(chave, estado);

  const consulta = useQuery({
    queryKey: chave,
    queryFn: () => consultarPush(fonte.push),
    // Em desenvolvimento não há worker.
    enabled: fonte.activo && import.meta.env.PROD,
    staleTime: Infinity,
    retry: false,
  });
  const activar = useMutation({ mutationFn: () => activarPush(fonte.push), onSuccess: gravar });
  const desactivar = useMutation({ mutationFn: () => desactivarPush(fonte.push), onSuccess: gravar });

  return { estado: consulta.data, activar, desactivar };
}
