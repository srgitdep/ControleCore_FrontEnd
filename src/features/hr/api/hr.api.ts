import { api } from '@/shared/config';
import type {
  ActualizarFuncionarioPayload,
  CriarFuncionarioPayload,
  DarAcessoPayload,
  Employee,
  Employee360Profile,
  WeeklySchedule,
} from '../types';

/**
 * Lista todos os funcionários activos da empresa autenticada.
 * Dados sensíveis (salário, BI, NUIT) não são retornados por este endpoint.
 */
export const getEmployees = async (): Promise<Employee[]> => {
  const { data } = await api.get<Employee[]>('/hr/funcionarios');
  return data;
};

/**
 * Adiciona um funcionário. Com acesso ao sistema segue o processo de entrada de um
 * utilizador (código e senha inicial por e-mail); sem acesso fica só no RH.
 */
export const criarFuncionario = async (payload: CriarFuncionarioPayload) => {
  const { data } = await api.post<{ id: string; code: string; acessoSistema: boolean }>(
    '/hr/funcionarios',
    payload,
  );
  return data;
};

/**
 * Corrige o cargo ou a loja de um funcionário. O contrato activo mantém o cargo que tinha,
 * como histórico. Cada recibo guarda a loja do funcionário quando é processado: mudá-lo de
 * loja não mexe nos recibos que já a têm, só nos antigos, de antes de haver loja.
 */
export const actualizarFuncionario = async (id: string, payload: ActualizarFuncionarioPayload) => {
  const { data } = await api.patch<{ id: string; cargo: string | null; lojaId: string | null }>(
    `/hr/funcionarios/${id}`,
    payload,
  );
  return data;
};

/** Dá acesso ao sistema a um funcionário que ainda não o tem. */
export const darAcessoAoSistema = async (id: string, payload: DarAcessoPayload) => {
  const { data } = await api.post<{ id: string; email: string; emailEnviado: boolean }>(
    `/hr/funcionarios/${id}/acesso`,
    payload,
  );
  return data;
};

/**
 * Retorna a escala semanal de turnos.
 * @param dataInicial - YYYY-MM-DD
 * @param dataFinal   - YYYY-MM-DD
 * @param lojaId      - Opcional. Se omitido, retorna todas as lojas.
 */
export const getWeeklySchedule = async (
  dataInicial: string,
  dataFinal: string,
  lojaId?: string,
): Promise<WeeklySchedule> => {
  const params: Record<string, string> = { dataInicial, dataFinal };
  if (lojaId) params.lojaId = lojaId;

  const { data } = await api.get<WeeklySchedule>('/hr/escalas/semanal', { params });
  return data;
};

/**
 * Retorna a Visão 360º de um funcionário.
 * @param id - ID do funcionário
 */
export const getEmployee360Profile = async (id: string): Promise<Employee360Profile> => {
  const { data } = await api.get<Employee360Profile>(`/hr/employees/${id}/360-profile`);
  return data;
};
