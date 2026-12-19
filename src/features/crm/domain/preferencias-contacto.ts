import {
  CANAIS_DE_CONTACTO,
  FINALIDADES_CONSENTIMENTO,
  type CanalComunicacao,
  type DecisaoDeContacto,
  type FinalidadeConsentimento,
} from '../api/clientes.api';

export const chaveDaDecisao = (finalidade: FinalidadeConsentimento, canal: CanalComunicacao) =>
  `${finalidade}|${canal}`;

/**
 * As decisões de uma pessoa (o cliente, com `contactoId` null, ou um contacto), por
 * finalidade e canal. O que não está no mapa está por saber.
 */
export function decisoesDe(
  decisoes: DecisaoDeContacto[],
  contactoId: string | null,
): Map<string, DecisaoDeContacto> {
  return new Map(
    decisoes
      .filter((d) => d.contactoId === contactoId)
      .map((d) => [chaveDaDecisao(d.finalidade, d.canal), d]),
  );
}

/** O que a cronologia mostra de um `CONSENTIMENTO_ALTERADO`. */
export interface ResumoDoConsentimento {
  concedido: boolean;
  finalidade: FinalidadeConsentimento;
  canal: CanalComunicacao;
  contactoNome: string | null;
  evidencia: string | null;
}

/**
 * Lê o detalhe gravado no evento, ou `null` se não tiver a forma esperada (um evento
 * antigo, ou de outra origem): a cronologia mostra então só o título.
 */
export function resumoDoEventoDeConsentimento(dados: unknown): ResumoDoConsentimento | null {
  if (!dados || typeof dados !== 'object') return null;
  const d = dados as Record<string, unknown>;
  const finalidade = d.finalidade as FinalidadeConsentimento;
  const canal = d.canal as CanalComunicacao;
  if (
    typeof d.concedido !== 'boolean' ||
    !FINALIDADES_CONSENTIMENTO.includes(finalidade) ||
    !(CANAIS_DE_CONTACTO.includes(canal) || canal === 'PUSH')
  ) {
    return null;
  }
  return {
    concedido: d.concedido,
    finalidade,
    canal,
    contactoNome: typeof d.contactoNome === 'string' ? d.contactoNome : null,
    evidencia: typeof d.evidencia === 'string' ? d.evidencia : null,
  };
}
