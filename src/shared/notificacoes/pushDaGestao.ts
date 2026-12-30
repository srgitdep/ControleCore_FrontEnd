import { api } from '@/shared/config';
import { PWA_DO_SISTEMA } from '@/shared/pwa/pwaDoSistema';
import type { PushDoAparelho } from './push';

const BASE = '/notificacoes/push';

export const pushDaGestao: PushDoAparelho = {
  // O mesmo worker da aplicação instalada: dois com o âmbito `/` substituíam-se um ao outro.
  worker: PWA_DO_SISTEMA.worker,
  ambito: PWA_DO_SISTEMA.ambito,
  instalavel: true,
  chave: async () => (await api.get<{ chave: string | null }>(`${BASE}/chave`)).data.chave,
  subscrever: (dados) => api.post(`${BASE}/subscrever`, dados),
  anular: (endpoint) => api.delete(`${BASE}/subscrever`, { data: { endpoint } }),
};
