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

/** Uma loja que se pode escolher para receber o relatório. */
export interface LojaParaRelatorio {
  id: string;
  nome: string;
  activa: boolean;
  /** O interruptor da loja: desligado, ninguém recebe o relatório dela. */
  relatorioActivo: boolean;
  souGestor: boolean;
}

/** Como a pessoa quer receber o relatório diário. */
export interface PreferenciaRelatorioDiario {
  /** Falso enquanto nunca gravou: os valores são os de omissão (as lojas que gere, 07:00). */
  personalizada: boolean;
  receber: boolean;
  /** `HH:MM`, hora de Maputo, de meia em meia hora. */
  hora: string;
  todasAsLojas: boolean;
  lojaIds: string[];
  email: string | null;
  lojas: LojaParaRelatorio[];
}

export type PreferenciaRelatorioDiarioInput = Pick<
  PreferenciaRelatorioDiario,
  'receber' | 'hora' | 'todasAsLojas' | 'lojaIds'
>;

export const relatorioDiarioApi = {
  /** Envia já ao gestor o relatório de um dia (por omissão, ontem). */
  enviar: async (lojaId: string, dia?: string) => {
    const { data } = await api.post<EnvioRelatorioDiario>('/vendas/relatorio-diario/enviar', {
      lojaId,
      ...(dia ? { dia } : {}),
    });
    return data;
  },
  obterPreferencia: async () => {
    const { data } = await api.get<PreferenciaRelatorioDiario>('/vendas/relatorio-diario/preferencias');
    return data;
  },
  gravarPreferencia: async (dados: PreferenciaRelatorioDiarioInput) => {
    const { data } = await api.put<PreferenciaRelatorioDiario>(
      '/vendas/relatorio-diario/preferencias',
      dados,
    );
    return data;
  },
  listarEnvios: async (lojaId: string) => {
    const { data } = await api.get<EnvioRelatorioDiario[]>('/vendas/relatorio-diario/envios', {
      params: { lojaId },
    });
    return data;
  },
};
