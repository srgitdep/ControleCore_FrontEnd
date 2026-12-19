import type { ClienteCoincidente } from '../api/clientes.api';

/** O mínimo de um motivo para criar um cliente apesar de coincidir com outro (o do servidor). */
export const MOTIVO_DUPLICADO_MINIMO = 3;

/**
 * Os clientes coincidentes de um erro da API, se o erro for o 409
 * `crm.cliente.possivel_duplicado` (plano §4.17, F1.3); senão `null`.
 */
export function duplicadosDoErro(erro: unknown): ClienteCoincidente[] | null {
  const resposta = (
    erro as {
      response?: { status?: number; data?: { codigo?: string; duplicados?: unknown } };
    }
  )?.response;
  if (resposta?.status !== 409 || resposta.data?.codigo !== 'crm.cliente.possivel_duplicado') {
    return null;
  }
  const lista = resposta.data.duplicados;
  return Array.isArray(lista) ? (lista as ClienteCoincidente[]) : [];
}
