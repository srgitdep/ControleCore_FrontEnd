/**
 * Notas da ficha do cliente e os dois eventos novos da cronologia (plano §4.17, F1.6).
 * O servidor guarda o detalhe dos eventos em `dados` (JSON livre): estas funções
 * lêem-no com cuidado e devolvem `null` quando não o reconhecem, para a cronologia
 * mostrar só o rótulo em vez de partir.
 */

/** O limite do servidor (`CriarNotaDto`). */
export const NOTA_MAX_CARACTERES = 2000;

/** O texto pronto a gravar: sem espaços à volta, ou `null` se não sobrar nada. */
export function textoDaNota(texto: string): string | null {
  const limpo = texto.trim();
  return limpo ? limpo : null;
}

export interface ResumoDaNota {
  excerto: string;
  autorNome: string | null;
}

/** «Pediu orçamento para 20 cadeiras…» e quem a escreveu, num `NOTA_ADICIONADA`. */
export function resumoDoEventoDeNota(dados: unknown): ResumoDaNota | null {
  if (!dados || typeof dados !== 'object') return null;
  const d = dados as Record<string, unknown>;
  if (typeof d.excerto !== 'string' || !d.excerto.trim()) return null;
  return {
    excerto: d.excerto,
    autorNome: typeof d.autorNome === 'string' ? d.autorNome : null,
  };
}

/**
 * Um dos lados da mudança de responsável: `null` é «ninguém» (não havia, ou foi
 * tirado); `{ nome: null }` é alguém cujo nome já não se sabe (utilizador removido).
 */
export type LadoDaMudanca = { nome: string | null } | null;

export interface ResumoDaMudancaDeResponsavel {
  de: LadoDaMudanca;
  para: LadoDaMudanca;
}

const lado = (id: unknown, nome: unknown): LadoDaMudanca =>
  typeof id === 'string' ? { nome: typeof nome === 'string' ? nome : null } : null;

/** De quem para quem, num `RESPONSAVEL_ALTERADO`. */
export function resumoDoEventoDeResponsavel(dados: unknown): ResumoDaMudancaDeResponsavel | null {
  if (!dados || typeof dados !== 'object') return null;
  const d = dados as Record<string, unknown>;
  const valido = (id: unknown) => id === null || typeof id === 'string';
  if (!valido(d.deId) || !valido(d.paraId)) return null;
  return { de: lado(d.deId, d.deNome), para: lado(d.paraId, d.paraNome) };
}
