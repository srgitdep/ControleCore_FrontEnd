/**
 * Se um telefone de cliente é válido: entre 7 e 15 algarismos, sem contar o indicativo 258.
 *
 * É a regra do servidor (`crm/identity/domain/cadastro-minimo.ts`), repetida aqui só para
 * avisar junto ao campo antes de enviar: quem decide é o servidor. 7 cobre os fixos
 * curtos, 15 é o máximo do E.164 — aceita números estrangeiros, ao contrário do critério
 * do estafeta (`normalizarTelefoneMz`), que só aceita telemóveis moçambicanos.
 */
export const TELEFONE_MIN_ALGARISMOS = 7;
export const TELEFONE_MAX_ALGARISMOS = 15;

export function telefoneValido(telefone: string): boolean {
  let algarismos = telefone.replace(/\D/g, '');
  if (algarismos.length === 12 && algarismos.startsWith('258')) algarismos = algarismos.slice(3);
  return algarismos.length >= TELEFONE_MIN_ALGARISMOS && algarismos.length <= TELEFONE_MAX_ALGARISMOS;
}
