import type { TFunction } from 'i18next';
import type { MotivoCrm } from '../api/motivos.api';

/**
 * O nome a mostrar de um motivo: o que a empresa lhe deu ou, num motivo inicial, o
 * traduzido pelo código. Um só sítio, para as definições, as oportunidades e a procura
 * mostrarem o mesmo nome.
 */
export function nomeDoMotivo(
  motivo: Pick<MotivoCrm, 'tipo' | 'codigo' | 'nome'>,
  t: TFunction<'crm'>,
): string {
  if (motivo.nome && motivo.nome.trim()) return motivo.nome;
  return t(`motivos.${motivo.tipo}.${motivo.codigo}`, { defaultValue: motivo.codigo });
}
