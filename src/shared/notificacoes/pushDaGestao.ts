import { api } from '@/shared/config';
import type { PushDoAparelho } from './push';

const BASE = '/notificacoes/push';

export const pushDaGestao: PushDoAparelho = {
  worker: '/push-handlers.js',
  ambito: '/',
  instalavel: false,
  chave: async () => (await api.get<{ chave: string | null }>(`${BASE}/chave`)).data.chave,
  subscrever: (dados) => api.post(`${BASE}/subscrever`, dados),
  anular: (endpoint) => api.delete(`${BASE}/subscrever`, { data: { endpoint } }),
};
