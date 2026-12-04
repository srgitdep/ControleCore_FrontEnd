import { api } from '@/shared/config';

export type EstadoEnvioRelatorio = 'ENVIADO' | 'FALHOU' | 'SEM_GESTOR';

/** Um envio do relatório diário de vendas de uma loja. */
export interface EnvioRelatorioDiario {
  id: string;
  /** O dia relatado, `AAAA-MM-DD`. */
  dia: string;
  destinatario: string | null;
  estado: EstadoEnvioRelatorio;
  erro: string | null;
  manual: boolean;
  createdAt: string;
}

export const relatorioDiarioApi = {
  /** Envia já ao gestor o relatório de um dia (por omissão, ontem). */
  enviar: async (lojaId: string, dia?: string) => {
    const { data } = await api.post<EnvioRelatorioDiario>('/vendas/relatorio-diario/enviar', {
      lojaId,
      ...(dia ? { dia } : {}),
    });
    return data;
  },
  listarEnvios: async (lojaId: string) => {
    const { data } = await api.get<EnvioRelatorioDiario[]>('/vendas/relatorio-diario/envios', {
      params: { lojaId },
    });
    return data;
  },
};
